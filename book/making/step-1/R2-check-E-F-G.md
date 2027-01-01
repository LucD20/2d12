# R2: the source check of E, F and G

Checked 2027-01-01 against the files on this branch, and against `origin/pack-premades` (commit a429f10, 2026-12-31) with `git show`. Nothing else was changed. Short paths as in the reports: **B14**, **B2**, **BD**, **RD**, **RB** (= F's BL), **CC**, **SK**, **TD**.

**Verdicts on the 22 contradictions of E and F:** settled 7 · real, for Lucas 7 · not a contradiction 6 · restated 2.

**How much was opened:** E about 75 of 79 rules, F about 55 of 84, every "Replaced" row that a guide would lean on, all 22 contradictions. G: both audit files counted by script, 42 of its quotes of Lucas checked word for word, 14 of its other citations opened.

## 1. Report E (creatures and Reactions)

### The contradictions

- **E-C1 (are Chapter 14's numbers usable): settled.** The bands, the score, the ratings, the prices and the Attributes were each decided between 2026-12-01 and 12-04 (BD:800, BD:817, BD:837, BD:945, BD:1026, BD:1048). `.claude/rules/bestiary.md` ("placeholders until replaced") and `rules-src/README.md:23` ("open boxes") are older text. What stays true: B14:354 and `HANDOFF.md:14` call every number a playtest value. A guide says "decided, and a playtest value".
- **E-C2 (encounter bands): settled.** BD:800 (Lucas, 2026-12-01: "A") and BD:837 ("Yes"); printed at B14:20-25. `HANDOFF.md:14` points at the 2026-11-30 section, one day older.
- **E-C3 (NPC Dominant Damage at Down): settled.** RB:65 and RB:555 (Lucas, 2026-12-31: no). `HANDOFF.md:24` is stale.
- **E-C4 ("written about the target"): real, for Lucas.** The cards are as E says: Bulwark, Shield of Faith and Snap Shot write "the target"; Backhand, Slip Away, Rebuke and Not One Step write "an enemy ..." with Target "The triggering creature"; Shield the Faithful writes "The ally"; Opportunity Attack "The triggering enemy". B2:145 and CC:29 state one form, B2:157's own example uses the other. Question 1.
- **E-C5 (Kindling has no Target line): real, for Lucas.** `bestiary.json:1234` has none; B2:145 says every Reaction has one. Small; it goes with question 1.
- **E-C6 (Attributes add up to +3 or +4): not a contradiction.** Lucas's words are "usually the sum is 3-4 at stage 0" (BD:1048), and B14:326 shows the Wolf at +2 and says "a little under the guide". The four low creatures are a Minion or a Grunt (Goblin Sneak +1, Grave Wisp, Ash Acolyte and Wolf +2). A guide may add "small creatures often sit under it"; no answer is needed.
- **E-C7 (a second Feature at no cost): settled, on the unmerged branch.** `origin/pack-premades:book/rules-backlog.md:13` (Lucas, 2026-12-31): Either Hand is "a second Feature, at no cost: the javelin was priced with no Banes. CV 100 stays." Chapter 14 there prints the Feature but not the principle. Natural Armor being free is still Claude's assumption (RB:522). Question 7.
- **E-C8 (a part that waits until after the Action): not a contradiction.** RB:681 bans "after the Strike resolves" as a **Trigger's moment** ("Trigger can just be 'damages you'"). B2:99 is another thing: an Interrupt whose Effect has a later part. Lucas used that reading himself on 2026-11-26 (RB:967: "since the effect is after the damage, not a setup, it happens then"), and Foundry builds it (`paladin.json:547`, `@Pause[After the damage]`). Restated: the rule stands; only Bulwark writes it, and Bulwark waits for its rebuild (RB:905).
- **E-C9 (rare triggers): restated.** CC rule 16 is a guide line, and Lucas set the charter aside for the Reactions (RD:292, 2026-11-27). His own line is RD:15: "I dont want to limit Reactions by rules like that, we limit each case as we go", and he approved Rebuke at 2 squares (RB:719), Not One Step and Opportunity Attack. The true rule: say how often the trigger comes, and pay for it with Frequency, range or cost. No answer is needed; CC:29 should be reworded when the guide is written.
- **E-C10 (one main thing and one rider, against Interpose): not a contradiction.** The line is about "a Round Action or a Reaction" and adds that complexity goes to the rare cards (RB:1124). Interpose costs 1R and 1 Surge and was fixed and kept in the Level 2 review Lucas applied (RB:81). A guide treats it as an exception and never as a model.
- **E-C11 (CC:14 points to `book/ruler/reactions.md`): settled.** The file is only in `archive/ruler-old/legacy-2026-11/`. Drop the pointer. No current measure of how often a moment fires exists: that is a gap.
- **E-C12 (summons have no Reactions): not a contradiction.** B10:150 is the summon's own rule. Only the old reason in `magic-design.md:479` is dead.

### Current rules: wrong or imprecise

- **E6, E15 (Health printed as Vigor / Resolve / Grit; a third of each into Grit).** E cites RB:63 as a decision. It is a **trial**: RB:62 "on trial", `HANDOFF.md:11`, `MASTER-PLAN.md:34` ("play it, then keep it or drop it"). Fix: mark both lines "on trial"; the totals (24, 50, 99) and the free split are the decided part.
- **E8, E9 (reference numbers).** The numbers are the book's and are right. The cited decisions hold older ones (BD:511: a Standard's 7 / 11; BD:440: an Elite's Action worth 9 or 10). Fix: cite B14:111, B14:124 and B14:132 alone.
- **E40 (one Reaction and one Feature free; price the next).** Add the two cases that cost nothing: Natural Armor (Claude's assumption, RB:522) and a Feature that only gives back what the number never lost (E36).
- **E44 (Spellcraft).** Right on `origin/pack-premades` (RB:16 there). On this branch B14:211 still prints "Arcana DC 16". A guide written before the merge must say which.
- **E61 (choose a trigger that doesn't fire most rounds).** See E-C9: write it as a question with its price, never as a ban.
- **E62 (one main thing, at most one rider; "For: all").** The source says "a Round Action or a Reaction" (`.claude/rules/cards.md:18`). An Encounter card may carry more.
- **"Live numbers off their reference", Hurled Goblin.** Its 7 / 11 is exactly the Standard's reference of 2026-11-26 (BD:511), before the numbers were retuned. E's reason ("the throw's placement is the rest of its price") is a guess. More likely the line was never moved. For the creature pass; no rule depends on it.
- Everything else opened matched its source, the three lines from `origin/pack-premades` included (E36, E44, and Chapter 14's diff there).

### "Replaced" rows

All rows opened are real. Two notes. The Grave Wisp is a **Grunt**, CV 55 (B14:367); RD's headings still call them a Standard. "Opportunity Attack is set aside" is replaced as E says (`talents-party1.json:6`), and "no creature has one by default" still holds (B2:97).

## 2. Report F (gear, folk, Skill Talents, Foundry)

### The contradictions

- **F-C1 (undefined words in a Skill Talent): settled.** SK:186 (Lucas, 2026-12-03, later the same day than SK:119) and `18-skills.md:6`. Trap 14 of `research/skill-talents.md` is out of date.
- **F-C2 (do folk features ask, or happen by themselves): restated, for Lucas.** RB:630 is Claude's proposal of 2026-12-14, never answered. Lucas's later line goes the other way: the open "0R and 0 AP pass" (RB:197, 2026-12-25: "see if they are just 'fake passives'") and Stone Blood, which he made cost 1R on 2026-12-30 ("we dont want 'fake passives'", RB:198). So a free feature with no reason to hold it is fixed by a price or a real choice, not yet by making it automatic. Question 2.
- **F-C3 (a property on 2 or 3 weapons): not a contradiction.** RB:703 says each "should appear on at least 2–3 weapons" as the groups are designed. A group is planned as six weapons and two are built (F7). Lucas approved Unassuming as "the new property" ten days after the rule (`picks-redesign.md:117`). A guide counts the weapons planned, and names them in the proposal.
- **F-C4 (two-handed weapons pay more than +4 a Tier): real, for Lucas.** `weapon-worth.md:12` says so itself: "Lucas's to judge". The Longsword's row was his decision of 2026-11-16, after the rule of 2026-11-12. Question 5.
- **F-C5 (one bare number per armor list): settled.** `armor-redesign.md:141`, the same day: "Medium's Resistance becomes two armors". The limit reads: one kind of number a list.
- **F-C6 (may an item raise a Defense): real, for Lucas.** `items-economy.md:15` (2026-11-06): no item changes a Defense, but for a narrow +1. B2:334 (2026-12-15): Item bonuses add up to +2 on a value, with "a ring's +1 to every Defense" as the example. The cap is settled (later). What one item may give is not. Question 3.
- **F-C7 (one folk feature, and the Dwarf's second line): real, for Lucas, small.** RB:189 and RB:240 are his; nothing says if another folk may have such a line. Question 8.
- **F-C8 (Gap Thrust): real, for Lucas.** RB:202 is open ("too circumstantial", to rework in the price pass). The card is unchanged. Question 6.
- **F-C9 (where the Technique band is written): not a contradiction.** Nothing disagrees with RB:531. It is a gap in where the rule stands: the bows', swords' and knives' records still print the old band.
- **F-C10 (what Draining costs): real, for Lucas.** Decided: start with 1 less Surge (magic-design decisions 80 and 89; `armor-redesign.md:89`, 2026-12-14; RB:660; `decided.md:19`; Foundry `config.mjs:400`). The book prints another rule: the first Surge spent on a spell costs 1 more (`15-gear.md:271`, `09-glossary.md:79`). I found no decision for it either. The Level 2 review listed "Surge and Draining glossary" under Keep (`level2-review/1-core-rules.md:5`) and Lucas applied that review (2026-12-30), but no words of his are on it. Question 4.

### Current rules: wrong or imprecise

- **F15 with F17.** Add what the branch decided: a level 1 PC keeps the class's starting Mastery, "Level 1 keep at 5" (`origin/pack-premades` RB:10), and the Technique unlocks at 10. So most level 1 characters start without their Technique. A maker of a level 1 kit must know it.
- **F30.** Heavy's Draining is bigger than Medium's: the first spell on each of your turns costs 1 more as well (`15-gear.md:271`). The text itself is in doubt: F-C10.
- **F53 (an Action or a Reaction is once an encounter).** The decision adds "exceptions allowed where a card needs one" (`folk-design.md:38`).
- **F62 (never add a number).** The book says it flatly (`18-skills.md:103`). TD:186 (T1) keeps a fallback: a Boon in a very circumstantial case "may be allowed from time to time". A guide should print the book's line and name the fallback as rare.
- **F79 (keep names unique among cards).** `cards/README.md:18` doesn't say it, and no line of that file does; only the second half (an extra never repeats a core field, t177, line 74) is there. Find the source or mark the first half as Claude's.
- **R7.** Not "probably the book's newer text": see F-C10. Until Lucas answers, neither side is current.
- **R8 (Milanese Harness).** Confirmed: RB:64 ("Gone: an enemy could pass a Bloodied creature's space") is part of the Grit trial, and `foundry-backlog.md:44` says "If the trial stays". The passive moves with the trial.
- Everything else opened matched, the four lines from `origin/pack-premades` included (F17, F66, F70, F84) and R15 (nine folk cards Gold, Sharp Eyes Bronze).

## 3. Report G (the mistakes)

### The counts

- **Right:** A11 holds 282 findings, 243 on the book, 42 on card files (31 Basic Actions, 6 Archer, 5 Paladin). A12 holds 149, and 39 in C1, C2 and P1. The kinds G quotes match the files: 60 / 37 / 32 / 25, and 46 / 32 / 29 / 21.
- **Close:** "40 of 81 are two readings". By the audits' own labels it is 37 (20 and 17). The gap is G's own sorting, which it says it did.
- **Not reproduced:** the 92 of the Level 2 reports. Seven reports number 86 findings; two use another shape. Plausible.
- **One thing the counts hide.** The 92 are findings on one batch that another AI wrote in 30 commits (`level2-review/README.md:1-3`, `why-gemini-changed-it.md`). They show what a careless batch does, more than what this project's normal card work does. Types 7 (book and Foundry differ) and 10 (against a decision) are mostly from there.
- **Quotes of Lucas: 42 checked, 42 exact,** each on the line cited.

### Cases to correct before a guide uses them

- **Type 6, Backhand "can't be used" (A12 C2-002).** True when found; fixed since by a rule. B2:145 now counts the creature "whose turn starting or ending" sets the Reaction off as the triggering creature. Backhand is legal, and E holds it up as a good example. Write the case in the past tense.
- **Type 16, "Hit and Run: removed" (RB:904).** That was a PC Action, removed 2026-11-27. The Wolf has a Feature of the same name today (B14:347). Say which one.
- **Process 1.** Two of the "overturned" changes were kept when Lucas saw them: Bear the Blow and Stone Blood stay at 1R, Cinder Stride stays on Alteration (`level2-review/README.md:31-33`). The mistake is the missing record, not the change. G says so in half a line; a guide should say it plainly.
- **Process 13** reads RB:55 and RB:59 as one reversal. They are two trios: the first pass split three 1 AP attacks and left Fire Bolt's new line shared with two other cards; the second split those. The lesson (lay siblings side by side) holds.
- The other eleven process mistakes opened as cited.

### The 28 questions

**Clear, needed and true as written (15):** 1, 2, 3, 7, 9, 10, 11, 13, 15, 16, 17, 22, 23, 26, 27.

**To fix (13; 5, 8, 21 and 28 are small):**

- **4. Not true to Lucas for a Skill Talent.** "Something a character can't already do" is the opposite of his rule: anyone may try, and the Talent makes it clean (SK:201, `18-skills.md:105`). The trap is feeling forbidden. Write: "If anyone could already try this, does the card make it better without making it feel forbidden without it?" For a class card the matching line is "Improving basic actions doesnt make an interesting class" (RB:391).
- **5. Add his answer.** Likeness is a question for him, not a fault: "variance or similarity?" (`archer-redesign.md:263`).
- **6. Never put by him as a rule,** as G says. Keep it as a question asked of the whole kit, not of each card: his words are about a class and a creature ("NPCs need either more varied actions", BD:1089). Weapon rows, Basic attacks and some Techniques are plain on purpose. Question 9.
- **8. Add** "and used by no other card". No source I opened states that rule (see F79 above); the Wolf's Hit and Run reuses a removed Action's name.
- **12 and 14. Too wide.** As written they fail every good Skill Talent. Outside a fight, open words are wanted (SK:186; BRIEF.md, Traps). Add: "in a fight"; for a Skill Talent ask instead "does it give the table an idea and an example?"
- **18. Unclear** ("and not every time"). Write: "Would someone choose each one, and is none the choice every time?" It is his "fake passives" test (RB:198); cite it.
- **19. Unclear.** No case is given, and I could not tell what it catches that 17 and 18 don't. Give its case or merge it.
- **20. Too narrow.** "Against today's Basic Attack" is the Techniques' measure only (RB:531). A creature's Action is measured against their rank's reference (B14:111, B14:124), a Talent against the placeholder anchor (TD:314), and every PC option against the Standard with a margin (CLAUDE.md, "Always"). Write: "against the measure for its kind".
- **21. "Its band"** exists only for Techniques. Write "its band or anchor".
- **24. "Mostly alone" is vague, and it can be read as a ban** Lucas refused (RD:15, RD:96: "Snap Shot and Blood for Blood is actually fine"). Write: "If it stops a turn or moves inside one, is that paid for and said in the proposal?" (RD:11).
- **25. "At most one thing" is Claude's number.** His decision is "no rule", count the load and test it in play (TD:227, T9). Write: "What must the table remember, and until when? Say the count." Otherwise it is process mistake 12, a habit written as a limit.
- **28. Two questions in one:** the second reader, and the log. Split them.

**Missing, and needed:**

- **The Effects gate.** Nothing asks if the card can be built from existing rule data, or if a new option went to Lucas first. CLAUDE.md makes it mandatory; F72 to F78 hold the steps. One question: "Can Foundry build this in data, and is its automation rated honestly?"
- **Approval.** Nothing goes into the book until he says so (CC:16), and a mockup comes first. Question 28 logs the change but never asks if it was approved.
- **The shape of the card:** a printed Frequency, and one main thing with at most one rider for a Round Action or a Reaction (`.claude/rules/cards.md:18`).
- **The AI-writing check** on the card's text and Flavor (CLAUDE.md, 2026-12-16).

**"Who can answer".** The Ruler can't answer 23's "outside a fight" or "used on an ally"; those need a reader.

## 4. Questions for Lucas

The first four decide how many cards are written. The rest can wait for the guide's second pass.

1. **How does a Reaction name who it answers?** Today some cards say "the target" in the Interrupt or Trigger, and others say "an enemy ..." and then "Target: The triggering creature". Options: (a) both forms are right: "the target" when you pick who it protects or hits, "The triggering creature" when the moment picks; (b) every card uses "the target"; (c) leave the cards, drop the sentence from Chapter 2. **Recommend (a):** it matches the nine live cards and needs one card fixed (Shield the Faithful) and one sentence in Chapter 2.
   With it: a Reaction that changes only squares (Kindling) prints no Target line. Depends on it: every Reaction written from now on, for any class or creature.
2. **A free folk feature that answers a moment: a button, or automatic?** On 2026-12-14 I proposed that a folk keeps one button and the rest happen by themselves; you never answered. Since then you made Stone Blood cost 1R so it is a real choice. Options: (a) every folk feature is a real choice with a price or a trade-off, none automatic; (b) rare ones (Push Through, Rooted Line) become automatic, as a Last Gasp is; (c) decide in the 0R and 0 AP pass and write new folk as (a) until then.
   **Recommend (c):** it keeps your order (the Ruler and playtests first) and new folk don't add fake passives meanwhile. Depends on it: the shape of every folk feature and of any 0R card.
3. **What may one item add to a Defense?** In November: no item changes a Defense, except a narrow +1. In December: items add up to +2 on a value, and the book's example is a ring that gives +1 to every Defense. Options: (a) one item gives at most +1 to one Defense; the ring is only an example and gets rewritten; (b) an item may give +1 to all Defenses; (c) wait for the items pass, and no guide writes numeric items until then.
   **Recommend (a) now, with (c) for everything else:** a +1 to every Defense is a mandatory item, your first dislike. Depends on it: every ring, charm and shield, and the Bestiary's promise that no number assumes items.
4. **Draining: 1 less Surge at the start, or the first Surge spent costs 1 more?** You decided the first (2026-12-14). The book prints the second, Foundry does the first, and I found no decision for the change. Options: (a) the book's text: it costs nothing to someone who never casts, and bites a caster once; (b) your December rule, and the book goes back; (c) either, but only after the armor playtest.
   **Recommend (a):** a flat cut at the start also hits a character with a Talent that spends Surge and no spell. Depends on it: every Medium and Heavy armor, every caster in one, and Foundry's rule.
5. **Is a two-handed weapon +4 a Tier over a bow, or what the Longsword pays?** The rule says +4. The Longsword and the Mattock, both approved by you, come out 13% and 16% over the one-handed weapons. Options: (a) the pair is the real level, and the rule becomes "about +5"; (b) the rule stands and both rows come down; (c) leave it until a third two-hander is designed. **Recommend (a):** you approved both rows after the rule, and a lost hand also loses a shield or a second weapon. Depends on it: every two-handed weapon in nine groups still to write.
6. **Gap Thrust: close the item, or rework the card?** You called it too circumstantial. It now prices inside the band at Arms +2 and a little under at Arms +4. Options: (a) rework it in the price pass, as agreed; (b) close the item as it is. **Recommend (a),** and no guide teaches from it meanwhile: ignoring Guard is worth nothing against a target with none, which is most targets in the whole game.
7. **May a creature have a Feature at no cost when it only cancels a penalty their numbers never counted?** You ruled so for the orc's Either Hand. Options: (a) yes, as a rule in Chapter 14, with Natural Armor as the second case; (b) case by case. **Recommend (a):** it is one sentence and stops the next maker from pricing such a Feature.
8. **May another folk have a fixed line like the Dwarf's Born to the Weight?** Options: (a) yes, when the folk's body asks for it, paid in their fixed numbers; (b) the Dwarf is the only one. **Recommend (a).** Depends on it: every folk still to write.
9. **May "does it do something besides damage, a flat bonus or the usual condition?" stand in the checklist?** Options: (a) yes, asked of the whole kit of a class or creature; (b) yes, of every card; (c) no. **Recommend (a):** asked of every card it would refuse plain weapons and Basic attacks you approved.

## 5. Not checked

- RD lines 125 to 486, the four old creature records, the playtest logs, and the Foundry code beyond the lines cited.
- F's weapon records past the lines cited; the Ruler was not run, so F's +18% for Gap Thrust and the figures in `weapon-worth.md` are taken as written.
- G: 131 of its 173 sorted findings were not re-sorted; its "+n" sampled cases were opened only where quoted above.
- The Draining text's first commit: the clone is shallow, so git gives no date for it.
