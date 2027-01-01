# B. Wording and structure: how a card is written

> **Checked 2027-01-01: read `R3-check-B-and-missing.md` beside this.** It corrects some lines below, and it wins.

Paths: `src/` = `book/rules-src/`, `cards/` = `book/cards/`, `s0/` = `book/cards/stage0/`, `log` = `book/rules-backlog.md`, `charter` = `book/class-charter.md`, `struct` = `book/cards/card-structure.md`. The scan read 201 cards: 153 for PCs, 48 in `s0/bestiary.json`; 84 have an Attack or Save line. "For: all" = every card.

## 1. Current rules

### The order of the parts
- B1. Write the parts in this order: name and bar (Escalation, Frequency, cost), Flavor, traits, Distance and Area, Target, body. For: all. [decision | book] (2026-11-16; struct:150-160, src/01-roll.md:250-262)
- B2. Write the body in the order things happen: Requirement, Interrupt or Trigger, Setup, a word the card defines, an Effect before the roll, a Special about the roll, Attack or Save, Tiers, Critical, Effect, Special. For: all. [decision | book] (2026-11-16; struct:121,156, src/01-roll.md:278)
- B3. Give every line a label from Chapter 1's table. The label is its own field in the file, never typed into the sentence. For: all. [book | guide] (src/01-roll.md:264-276, cards/README.md:20)
- B4. Keep category and level in the file and off the card's face. For: all (a Talent's category: see X1). [decision] (2026-11-16; struct:121)
- B5. Give a card with no cost the cost `Passive` and one whole sentence under the label Passive. For: Feature, Talent. [decision | book] (2026-11-16; struct:148, src/01-roll.md:276)
- B6. List traits by group; the builder sorts them when it prints. The order is GROUPS in the builder. For: all. [book] (book/build_rules.py:23-27)
- B7. Put a spell's Paths and Schools on the bar, not with the traits. [Spell] already means Magical, Handle and Incanted, unless the card is Subtle. For: spell. [decision | book] (2026-12-15; log:597-599, src/07-traits.md:98)

### Target, Distance, Area
- B8. Give every Action a Target. Use "You" when it affects only its user. Only a Feature, a Passive, or an Action that only changes the ground goes without. For: all. [decision | book] (2026-12-10; log:689-693, src/01-roll.md:259)
- B9. Keep the Target plain: "One enemy", "One ally", "One creature". Don't add a range or a condition that the card says elsewhere. For: all. [decision] (2026-12-19; log:457-460)
- B10. Write target counts in words, and distances, areas and values in numerals. For: all. [guide] (2026-12-23; .claude/rules/book.md:22)
- B11. Don't write "up to" in a Target: "Two creatures" is one or two. If all are needed: "You must target two creatures". For: all. [decision | book] (2026-12-26; log:188, src/01-roll.md:326, src/02-turns.md:231)
- B12. Never write "up to" for damage. For: all. [book] (2026-12-16; src/01-roll.md:326, log:563-572)
- B13. Write Distance as "5 sq.", "Reach", or "Weapon" (the weapon's Range). For: Action, spell. [book] (src/01-roll.md:288,305)
- B14. Don't repeat that Line of Effect is needed. Write only the exception: "(no Line of Effect needed)". For: all. [book | guide] (src/02-turns.md:282, charter:28)
- B15. A lasting area says which side it affects, in its sentence ("Difficult Terrain for enemies"), and has no Target line for that. For: Action, spell. [guide] (charter:27; see X5)
- B16. Write terrain in its bracket form: [HT: ...], [OT: ...], [Wall: Low, ...]. For: all. [book] (src/03-movement.md:304,333-335,357-359)

### The roll, the Tiers, the Critical
- B17. Write the roll line right above the Tiers, naming who rolls: "Attack: Arms vs. Armor Defense", "Save: Appeal". A Strike always names its Defense. For: Action, spell, creature. [decision | book] (2026-11-16, Arms since 2026-11-28; struct:160, src/01-roll.md:260, log:563-572)
- B18. In a Save, the Tiers are the target's result, so Tier 1 is the worst for them. For: Action, spell. [book] (src/01-roll.md:152)
- B19. Each Tier's line holds its whole result. Tier 3 adds something, not only more damage. For: Action, spell. [guide] (charter:20)
- B20. A Tier that isn't written does nothing. For: all. [book] (2026-12-16; src/01-roll.md:261, log:563-572; see X3)
- B21. Put a Special that changes how the roll is made above the Attack or Save line. A Special about damage or duration goes last. For: Action, spell. [decision] (Lucas, 2026-11-17; struct:158)
- B22. Write a Critical under Tier 3, only when the card has its own. Every Basic attack card writes one. For: Action, spell. [decision | book] (2026-11-21 and 2026-11-26; src/01-roll.md:39-49, log:955)
- B23. Put fixed dice on the Tiers. Name a value ("Smite dice") only when its count changes. For: Action, spell. [guide] (charter:21)
- B24. Write the pool every time ([V] or [R]), then the dice, then the subtype (weapon damage takes the weapon's subtype). A creature's damage is whole numbers and dice with no [Mod]. For: all. [book | guide] (.claude/rules/book.md:18; src/01-roll.md:171,298-304, src/14-bestiary.md:219-240)
- B25. With no roll there is no [Mod]: name the Modifier ("8 + your Arms Modifier"). For: all. [decision] (2026-12-18; log:535)
- B26. Write damage first, then ";", then the riders. Riders happen even when the damage is 0. For: Action, spell, creature. [book] (src/01-roll.md:216)
- B27. Name the Tiers a later line needs: "on a Tier 2 or 3, ...". Otherwise it happens whatever the roll. For: all. [book] (src/02-turns.md:286)
- B28. A Bloodied or Strained line above the Attack line means the target already is. After the Tiers, this Action's damage counts. It must still do something on a Tier 3. For: Action, spell. [decision | book] (2026-11-21, 2026-12-04; struct:157, src/02-turns.md:286, cards/creating-features.md:28,40)

### Versions, Modes, Setup, Requirement, linked Actions
- B29. A Version is the same Action at another cost, under its cost as a heading. A Mode is another thing at the same cost, under its name. For: Action, spell. [book] (src/01-roll.md:280-286)
- B30. A costlier Version does a different thing first. It may also be slightly bigger, never enough to become the default. For: Action. [decision] (Lucas, 2026-12-02; charter:23)
- B31. Never write the same Tier lines twice: "As the 2 AP Version, with ...", then only what it adds. A card with no Tiers writes each Version in full. For: Action, spell. [decision | book] (2026-12-02; struct:129, src/01-roll.md:285)
- B32. Requirement comes first and is checked before paying. For: all. [book] (src/02-turns.md:239)
- B33. A Setup is optional unless it says "must". A "must" move that can't be made loses the whole Action. For: Action. [decision | book] (2026-12-27; log "X1-001", src/02-turns.md:219)
- B34. In text, "can" is optional; a bare verb is required. For: all. [book] (src/02-turns.md:260)
- B35. Write a linked Action's AP only when it has several Versions: "Seek (1A)". A named Action means that Action only. For: all. [decision | book] (src/02-turns.md:260,276, log:659)
- B36. Write a cost inside an Effect as the bar does: "2 AP · 3 Fury". For: all. [decision | book] (2026-12-26; log:157, src/02-turns.md:247)

### Reactions (timing and design: the Reactions agent)
- B37. Give every Reaction a Target line, and write its Interrupt or Trigger about "the target". For: Reaction. [book | guide] (src/02-turns.md:145, charter:29; see X2)
- B38. A Reaction answers your own Action only if it says so. For: Reaction. [decision] (2026-12-31; log:33-36)
- B39. Write "damages you" or "would damage you", never "after the Strike resolves". For: Reaction. [decision] (2026-12-12; log:679-682)

### Durations and frequency
- B40. Use only: EoT, a number of rounds, EoE, Fading, Toggle, or a condition's own end. Nothing lasts "until the start of your next turn". For: all. [book] (src/02-turns.md:403-448, log:1098,1362; Fading is a trial, src/02-turns.md:427)
- B41. Put "(2 rounds)" at the end of a short condition or stat line; open a sentence of several parts with "For 2 rounds, ...". For: all. [decision] (Lucas, 2026-12-28; .claude/rules/book.md:23)
- B42. One duration can serve two effects: "Hindered and Steadiness −2 (2 rounds)". For: all. [decision] (2026-12-21; log:373-375)
- B43. On a [Woven] or [Sustained] card write "while woven" or "while sustained", never "while held". For: spell. [decision] (2026-12-28; .claude/rules/book.md:23)
- B44. Say how often a repeatable bonus works. "Once a round" is once per turn-cycle. For: all. [decision | book] (2026-12-04; cards/creating-features.md:32, src/02-turns.md:336-366)

### Words
- B45. A creature is always "they", monsters too; "it" is a thing. For: all. [decision | book] (2026-12-26; log:161-165, src/01-roll.md:318)
- B46. Put traits in brackets before the word Action: "a [Strike] Action". [A, B] needs both; "[A] and [B]" means either. For: all. [book] (src/01-roll.md:330-334)
- B47. Write a weapon property before "weapon": "a Light weapon". For: all. [book | guide] (src/01-roll.md:336, charter:26)
- B48. Put a Boon's or Bane's name after the amount: "1 Boon (Field)". An unnamed one is 1, rarely 2, never "+1 per X". For: all. [decision | book] (2026-12-14; log:636-639, src/01-roll.md:55)
- B49. Give a condition its value, and its end if the card sets one: "Slowed 2 (1 round)", "Daunted of you", "Provoked 1 by you", "Guard 6", "Resistance Fire 2". For: all. [book] (src/08-conditions.md, src/04-health.md:131, src/README.md; creatures and magic agents own the values)
- B50. Use the book's word. If a card needs a word the rules don't define, write the rule first. For: all. [decision | guide] (Lucas, 2026-11-15; CLAUDE.md "The system's purpose", charter:19)
- B51. Don't explain a rule the book has; link it. A class page doesn't explain its cards. For: class, all. [decision] (2026-12-19; log:432-434)
- B52. A Passive has no "While your Escalation is N or more". For: Feature. [guide] (charter:24)
- B53. Don't repeat "outside a fight" or "the GM sets the DC" on a Skill Talent. For: Talent. [guide] (2026-12-23; .claude/rules/book.md:22)

### Flavor and names
- B54. Write a Flavor for every card: one sentence, "You..." or "Your...", present tense, what is done and seen and a hint of the effect. No mood line, no epigram (Lucas: "reading too much like AI text"). For: all. [decision] (2026-11-14; cards/README.md:79-81, charter:30)
- B55. Check the Flavor and text against `book/research/ai-writing-signs.md`. For: all. [decision] (2026-12-16; CLAUDE.md "AI-writing check")
- B56. Give each card a name no other card has; the build stops on a repeat. For: all. [guide] (book/cards.py:21,35)
- B57. Avoid a name another game is known for (Lucas on Evil Eye: "Evil Eye is PF2e name") and one that sounds like a term in use (Taunted and Daunted). For: all. [decision] (2026-12-19; log:440,773,1031)

### The file
- B58. Write cards in `s0/*.json` (a Basic Action in `cards/basic-actions.json`), never in the built book. Fields: `name`, `category`, `level`, `flavor`, `traits`, `escalation`, `frequency`, `cost`, `distance`, `area`, `target`, `body`, `blocks`. For: all. [guide] (cards/README.md:20)
- B59. Put only what a Version or Mode changes in its block. Overcast is data, not a body line. For: Action, spell. [guide] (cards/README.md:20-22)
- B60. Write "As the N AP Version, ..." under an empty label: Foundry finds the line by those words. For: Action, spell. [guide] (cards/load.mjs, `readBody`)
- B61. Don't put a Special above the roll inside a block: the loader stops with an error. Put it at card level. For: Action, spell. [guide] (cards/load.mjs, `fromStructure`)

### Unwritten conventions (what the live cards do; no rule says so)
- U1. A creature's card calls it by its noun in lower case ("the orc") and never says "you" in the body: 48 of 48.
- U2. A creature's Distance is "Reach (1)"; a PC's is "Reach" or "Weapon".
- U3. Every line ends with a period, and no card uses "cannot", "should", an em dash or a curly quote: 201 of 201.
- U4. Brackets with several traits are in alphabetical order: 16 of 16.
- U5. Names have one to three words: 193 of 201.
- U6. The target is "the target" and the verb is present: "the target is Pushed 1". In all, 24 cards use this "is" form.
- U7. A bonus for later in the turn reads "Your next [X] Action this turn ...".
- U8. An Escalation hook reads "Once an encounter, when ..., your Escalation increases by 1." "Once an encounter" is used 8 of 8 times.
- U9. "Can" is the word for an option. "May" stands only on Brutish Grip and 4 Skill Talents.
- U10. You "gain" Boons and "take" Banes. Needling Word and Take the Opening say "has 1 Boon".
- U11. A card that changes another reads "Your [[Basic Attack]] gains, above its Attack line: **Strained:** ..." (Steady Draw, Low Blow, Sworn Blade, Press the Advantage). This types a label into the sentence, against B3.

## 2. Replaced: looks current but isn't
- R1. "Durations are EoT or rounds only" (charter:25). Replaced by EoE (2026-11-20, log:1362), Fading and Toggle (src/02-turns.md:427-448).
- R2. "No Critical line a class" (charter:22) as a ban on common Criticals. Every Basic attack now writes its own (2026-11-26, log:955).
- R3. "A second Version only when it does a different thing, never a bigger one" (charter:23). The change of 2026-12-02 follows it in the same rule, so the bold opening misleads.
- R4. One block a cost "written in full" (struct:129, first half). Replaced 2026-12-02 in the same paragraph.
- R5. "Weapon vs. Armor Defense", "Taunted", "Frightened" and "until the encounter ends" in the examples of struct. Now Arms, Provoked, Daunted and EoE. Don't copy its examples.
- R6. The trait list in `src/README.md:33` says Split is set aside and lacks Incanted, Auditory, Visual, Spell, Woven, Sustained and others. Current: GROUPS (B6) and src/07-traits.md:106.
- R7. One line per option on a class page saying what it does (`src/README.md:27`). Replaced 2026-12-19: "Dont explain each action, they are already explained in their texts" (log:432).
- R8. The old card fields `vs`, `versions`, `text`, `notes`, `modifies` (cards/README.md:32-54). They describe the old shape; only the loader still uses them inside. New cards use B58.
- R9. "Foundry and the ruler read the old files until the Foundry pass" (.claude/rules/cards.md). Both read `s0/` now (cards/load.mjs).
- R10. "Effects happen on Tier 2+", removed 2026-11-15 (log:1110), and the Self trait, removed 2026-11-29 (log:870; still in old entries at log:989).

## 3. Contradictions

### The sources disagree
- X1. **Is a Talent's category printed?** "written on its card" (src/05-characters.md:61, log:486-488, 2026-12-19) against "off the card's face" (struct:121, 2026-11-16). Depends on it: a card that says "one of your Combat Talents". Recommend: print it on Talents only. **Lucas.**
- X2. **A Reaction about "the target".** src/02-turns.md:145 says so; the same section's second example (line 157) writes "An enemy within 3 squares of you moves. Target: The triggering creature." Of 29 cards, 7 follow that example, and others with Target "You" or a named ally don't say "the target" either. Recommend: allow both forms and say when to use each. **Lucas.**
- X3. **A Tier that does nothing** is left out on 25 creature attack cards, written "No effect." on 12 cards (mostly Saves and Basic Actions), and written "0." on 3 (Footwork Lure, Rime Strike, Ricochet). B20 makes leaving it out safe. Recommend: leave it out on a Strike, "No effect." on a Save, never "0.". **Lucas.**
- X4. **"On a Tier 2" or "On Tier 2".** Chapter 2 writes "on a Tier 2 or 3" (src/02-turns.md:286), and 22 cards follow it. Six cards drop the "a": Follow-Through, Through the Press, both Elemental Blasts, Mind Needle, Frays of Sleep. **Clear:** the book's form.
- X5. **The side of a lasting area.** charter:27 asks for it. Consecrated Ground, Covering Fire, Burning Ground and Crack the Ground name it; Fault Line, Stonebind, Heat Haze, Flash Flood, Briar Snare, Cinder Stride and Pyre Burst don't. Depends on it: whether your own allies are slowed. Recommend: always name it. **Lucas** (or a default in Chapter 3).
- X6. **"Advance up to N" or "Advance N".** "Advance 5" already means up to 5 (src/03-movement.md:46), yet Chapter 2's Setup example writes "up to 5 squares" (src/02-turns.md:219), as do Cleave Through, Blood for Blood, Pounce and Press the Advantage. Recommend "Advance N". **Lucas**, minor.
- X7. **The Zenith frequency** is in the book (src/02-turns.md:366), but the card check refuses it (`foundry/twod12/tools/release-check.mjs:19`). **Clear:** the book; the check must learn it before the first Zenith card.

### Live cards that break a current rule (all **clear**; the rule is named)
- X8. Hammer Then Beak's Target is "Up to two creatures" (s0/gear.json:384). B11, 2026-12-26.
- X9. Swing and a Miss calls a creature "it" (s0/scoundrel.json:406). So does the Glossary's Charge row, "make a Basic Attack against it" (src/09-glossary.md:43). B45.
- X10. Second Wind and Living Stone write "3 Guard" and "4 Guard" (s0/fighter.json:86, s0/kineticist.json:121). B49: "Guard 3".
- X11. Drawing Light and Boss Punch put a Special about the roll after the Tiers (s0/paladin.json:194, s0/gear.json:289). B21.
- X12. Tempest Strike's Effect "On a Tier 2 or 3" sits above its Mode blocks, so above the roll it reads (s0/combat-talents.json:293). B2. The `after` field exists for this, and no live card uses it.
- X13. Fault Line writes the same three Tiers in both Versions (s0/kineticist.json:201). B31.
- X14. "Until the end of your turn" stands on Light Step, Take Aim, Lean and Feint. B40: "EoT". Take Aim says it twice.
- X15. Living Stone holds a whole Interrupt inside a Special (s0/kineticist.json:121), and Judge holds a 0R Reaction in one (s0/paladin.json:6). B3. Recommend a card of its own for each.
- X16. Seven class-page spells lack their class trait (Fault Line, Stonebind, Heat Shimmer, Mind Needle, Crooked Step, Borrowed Pace, Frays of Sleep); Hexing Stare, Heartfire and Blood Bloom have it. Perhaps meant: a spell you choose against one the class gives. No source says so. **Lucas.**
- X17. Three Flavors have more than one sentence (Second Wind, Push Through, Sworn Before the Gods), and 33 of 153 PC cards have no "you" or "your", 20 of them spells. B54 applies to new cards; older ones change when redone.
- X18. Ordinary words and numbers are bold on Follow-Through, Through the Press, Living Stone, Heat Haze, Feed on Misery, Hold the Hex and others: 34 places. The look says a term is bold only where it is defined (cards/card-look.md:205). **Clear.**
- X19. Take Aim, Bear the Blow and Ricochet write "(Chapter 3, ...)" where other cards use a `[[link]]`. B51.

## 4. Gaps
- G1. **No full list of the file's fields.** cards/README.md leaves out fields in use: `ranks`, `after`, `overreach`, `npc`, `weapon`, `mastery`, `armor`, `talent` on the new shape, `area` inside a block, `each` on a surge, and most keys of `foundry` (31 found). `level` is missing on 55 cards, and nothing says when it may be.
- G2. **No list of approved phrases.** U6 to U11 could be its first lines, once Lucas approves them.
- G3. **No Flavor rule for a creature.** B54's "You..." doesn't fit: creature Flavor describes the creature, "you" is the one hit, and 4 cards open with "You".
- G4. **No form for a card that changes another card's lines** (U11), so each writer invents one.
- G5. **Labels in use but not in Chapter 1's table:** Duration (14), a spell's surge line (14), a Path or School rank (14), Check, Daily. Chapter 10 explains some of them (magic agent).
- G6. **"Hit" is not a defined word,** yet Hurled Goblin, Stoke, Phantom Double and Ricochet use it. Say the Tier ("on a Tier 2 or 3") or define it.
- G7. **Something that happens on another's turn without being a Reaction** (Goading Mark, Pinning Fire) has no written form (Reactions agent).
- G8. **No length limit.** The median card has 39 words; the longest are Eclipse (143), Veil Wall (139), Phantom Double (137) and Flash Flood (134). These are measures, not limits.
- G9. **Naming rules are scattered** (B56, B57, and t802's list of old names that may not return). One short list would do.
- G10. "Once per turn", "once a turn" and "once per turn-cycle" each stand on one card. Nothing picks a form.

### What a script could check
**Checked today:** repeated names, frequency, trait keys, links, `@Condition` (release-check.mjs, `lintCards`), a named Boon's order (t533), old cards returning (t802), and the trait groups (t146).

**Could be checked, sure results:**
- labels from the list, in B2's order; no label typed into a sentence
- "up to" in a Target; a digit as a target count; no Target on an Action that isn't ground-only
- a [Strike] with no Attack line or Defense; the rolling trait against the word in the roll line
- a line with no period; a Tier that says "0."; "On Tier N"; "N Guard"
- banned text: "until your next turn", "save ends", "While your Escalation is", "Tier 2+", "after the Strike", "while held", "until the end of the encounter", "until the end of your turn", "(Chapter N"
- an R cost with no Interrupt or Trigger, and the reverse; an Area with no Area trait
- damage with no pool or subtype; "Strike Action" without brackets; brackets out of order
- a Basic attack with no Critical; the same Tiers in two Versions; Flavor of more than one sentence

**Could only warn, a person decides:** "it" for a creature, a Flavor with no "you", a Special in the wrong place, a lasting area with no side, bold in a sentence, a Tier 3 equal to Tier 2, text over some length.

## 5. Good examples
- **Get Under Its Skin** (s0/scoundrel.json:166): the 2 AP Version writes only what it adds, and its Strained line still has room on a Tier 3.
- **Lay On Hands** (s0/paladin.json:315): a Setup, no Tiers, and each Version in full, as B31 asks.
- **Shield of Faith** (s0/paladin.json:368): a Reaction with a Target line and its moment written about the target.
- **Snap Shot** (s0/archer.json:369): Interrupt, Setup and roll in the order they happen.
- **Consecrated Ground** (s0/paladin.json:552): a lasting area that names its side and opens with its duration.

Don't teach from struct's own examples (R5).

## 6. Not read
- The book's builder did not run (the Python `markdown` module is missing here), so its own warnings are not in this report. No test was run.
- `log` was searched by topic and read in parts, not whole. Its archived sections and the class redesign records were only grepped.
- Chapters 11 to 13 and 16 onward were read through their cards, not their prose.
- Magic, prices and dice, Reaction timing, creature ranks and item rules were read only where they touch wording; the other reports own them.
- How a card looks on the page or in Foundry was not checked.
- The scan uses patterns; a slip written in an odd form can be missed.
