# F. Gear, folk, Skill Talents, and what Foundry needs from a card

> **Checked 2027-01-01: read `R2-check-E-F-G.md` beside this.** It corrects some lines below, and it wins.

Short names used below: **BL** = `book/rules-backlog.md`; **CH2** = `book/rules-src/02-turns.md`; **CH-gear** = `book/rules-src/15-gear.md`; **CH-folk** = `book/rules-src/11-folk.md`; **CH-skills** = `book/rules-src/18-skills.md`.

**swords / knives / picks / bows / shields / armor** = `book/cards/<name>-redesign.md`; **folk-d** = `book/folk-design.md`; **skills-d** = `book/skills-design.md`; **talents-d** = `book/talents-design.md`; **items** = `book/items-economy.md`; **PROT** = `foundry/twod12/docs/EFFECTS-PROTOCOL.md`; **premades** = the branch `origin/pack-premades`, not merged, read by diff. A source with no date shown has none on the line cited.

## 1. Current rules

### A weapon (For: item)
- F1. Give every weapon one Weapon Group and its own Weapon Technique, usable only with that weapon while wielded. [book] (CH-gear:6, :216)
- F2. Write the row as Tier 1 / 2 / 3: a flat number plus at most one small exploding die, all [V], Tier 1 always 0. [book] (CH-gear:13, :24; `book/dice-guide.md`:48)
- F3. Set the level by hands: one-handed melee is about 2 a Tier over ranged, two-handed about 4. [decision] (2026-11-12; swords:27; picks:20; `book/cards/weapon-worth.md`:5). The live two-handers pay more: see C4.
- F4. Keep Tier 2 and Tier 3 well apart. Lucas: "just 1 damage difference between t2 and t3 doesnt look appealing." [decision] (2026-12-18; picks:117)
- F5. With several subtypes, list the default first; the wielder picks any listed one at each Strike. [decision] (2026-12-07; knives:136-138)
- F6. Argue only from the ten model weapons: Arming Sword, Longsword, Kukri, Dirk, Nadziak, Mattock, Buckler, Round Shield, Hunting Bow, Recurve Bow. Every other row is a placeholder. [decision, book] (2026-11-16; CH-gear:28; bows:696)
- F7. Plan a group as six weapons: two lines of three rungs (Basic, Advanced, Exotic). Build only the two Basic ones now; the other four are names. [decision] (swords:17; knives:13, :17; picks:14-15)
- F8. Work in this order: his brief in his words, research, then one decision at a time in a record with a reading page. Nothing enters the book until he says so. [guide] (`book/class-charter.md`:12, :16; `.claude/rules/cards.md`:18, :20)
- F9. Rungs normally follow how hard the weapon is to learn. Picks are the exception, since no source rates them. [guide] (picks:34)
- F10. Write properties, not traits, on a weapon. In text the property comes before the word, capitalized, no brackets: "a Light weapon". [book, guide] (CH-gear:130; class-charter.md:26)
- F11. Put a new property on at least 2 or 3 weapons; a one-off belongs in the Technique. Look first in the approved toolbox (Strapped, Dual-Grip, Grapple, Nonlethal, Sundering, Sweep, Backswing, Scatter, Cover X and others). [decision] (2026-12-08; BL:701-707)
- F12. Shove, Trip and Relocate as properties mean: the Basic Action of that name without a free hand. [book] (CH-gear:191-201)
- F13. Count hands before pricing: off hand 2 Banes, Light 1, a Two-handed weapon in one hand 3 (plus the off-hand Banes), Strung 3 while the other hand holds something. [book] (CH-gear:119, :124, :163)
- F14. Puncture X (material) lowers Guard, and no armor gives Guard: it works only when another effect gave it. Don't price it as an everyday bonus. [Claude's, from the book] (BL:527; CH-gear:203-208)

### Mastery and unlocks (For: item, class)
- F15. Unlock the Technique at Mastery 10 (Exotic: 20), later unlocks at 20, 30, 45 and 60. Strikes are Doomed below 10 with an Advanced weapon and below 20 with an Exotic one. [book] (CH-gear:233-240)
- F16. Mastery rises by 1 per won encounter, normal or harder, with one thing used. It never sits below half your highest in the group. [book] (CH-gear:222, :228)
- F17. A character made at level 2 whose class gives a starting Mastery has 10 in each weapon chosen for it, 0 in others; at level 1 the class's own number stands. [decision] (2026-12-31; premades, not merged: CH-gear:228 there)

### A Weapon Technique (For: Action, Reaction, item)
- F18. Price it at 10% to 35% over today's Basic Attack; a 2 AP Technique over two. Lucas: "10 to 35 percent more". [decision] (2026-12-18; BL:531)
- F19. One that works only in a circumstance (a Requirement on the target) sits at the top of the band or a little over. [decision] (2026-12-18; BL:532)
- F20. A Reaction Technique takes the same band, measured against the Standard's Strikes. Decide card by card. [decision] (2026-12-18; BL:534)
- F21. Price a whole turn, not only the card: Linked Basic Attacks are neither Doomed nor counted toward the 3 Strikes. Hammer Then Beak was +29% as a card and +86% in a turn. [guide] (2026-12-18; picks:413, :444). Tool: `node book/ruler/cli.mjs verdict`.
- F22. Shape: a Round card in the card Structure; the weapon's own thing, seen on most uses; writes 1[W]; Tier 3 adds something; no second Version that is only bigger; no copy of a class card. [guide] (swords:29; knives:27; picks:25)
- F23. One roll is the default; more only when the card says so. [Claude's reading of his answer] (2026-12-18; BL:537)
- F24. With no roll, write "your Arms Modifier", never [Mod]. [guide] (2026-12-18; BL:535)
- F25. Basic Attacks a Technique gives don't trigger Follow-Through. [decision] (BL:253)

### A shield (For: item)
- F26. Build a shield as a weapon with the property Shield X: +X Armor Defense through Raise Shield (Turn, 1 AP) for 1 round while wielded. No shield gives Guard; Lucas: "granting guard is a big deal." [decision, book] (2026-12-08; shields:18-19, :37-41; CH-gear:189)
- F27. Shield 1 on Basic and Advanced shields; 2 only perhaps on an Exotic one. [decision] (2026-12-08; shields:14, :18)
- F28. The bonus is an Item bonus. [decision] (2026-12-23; BL:331)

### Armor (For: item)
- F29. Armor Defense is 11 + Defense points for everyone. Armor never sets it: any character wears any armor and gets one passive. No armor: −2. [decision, book] (2026-12-14; CH-gear:255-257; BL:583; armor:91)
- F30. Take drawbacks from the category only. Light: none. Medium: Draining, Noisy. Heavy: Bulky, Draining, Noisy, Stiff, and it gives Resistance Slash 2. [book] (CH-gear:266-273)
- F31. Heavier means a bigger passive and bigger drawbacks, even in worth after them. [decision] (2026-12-14, "C"; armor:87). The themes (Light moves, Medium answers one threat, Heavy holds ground) are Claude's examples.
- F32. A passive has no button: no AP, no Frequency, no "you can". [decision] (2026-12-14, "All four"; armor:95)
- F33. It is always on, or on in a state the rules define, or an effect that always happens at a defined moment; its state or moment uses a defined word. [decision] (2026-12-14; armor:95)
- F34. At most one bare number per category list; the other passives change a rule. [decision] (2026-12-14; armor:95). See C5.
- F35. Don't bring back what he refused: removing a Critical row, a Ranged Bane, no Flanking at all, no Collision damage, Winded or Pressed 1 lower. [decision] (2026-12-14; armor:97-113; `book/cards/armor-balance.md`:94)
- F36. Make named armors; the category is only a tag. Lucas: "Players really dislike broad categories, they want named items." [decision] (2026-12-14; armor:139-141)
- F37. Give each armor a material (Cloth, Leather, Mail, Scale, Plate). It does nothing until another rule names it. Shields and weapons have none. [decision, book] (2026-12-18; CH-gear:275-289; BL:512-523)
- F38. Entry format: name, one italic Flavor line, "Passive:". [book] (CH-gear:318-371)
- F39. On an NPC, armor gives its material and nothing else; without armor, use the free Feature Natural Armor (material). That it is free is Claude's assumption. [decision] (2026-12-18; BL:521-522; `book/rules-src/14-bestiary.md`:200-202). Overlaps creatures.

### Other gear and magic items (For: item)
- F40. Say "worn" or "held". Gear gives its effect only then; carried gear gives nothing. [book] (CH-gear:377)
- F41. An item's bonus is named Item: items add up to +2 on one value and stand outside the cap of 4. An armor's drawbacks are penalties, inside the cap. [decision, book] (2026-12-15; CH2:327, :334; BL:646)
- F42. Magic items are a design record only; nothing of it is in the book. His goals: no mandatory item, none so cheap you buy it just because you can, no Attribute made king or dump. [decision] (2026-11-06; items:10-12)
- F43. Give options, not numbers; the Bestiary never assumes items. [agreed] (2026-11-06; items:15-16). See C6.
- F44. An item that must be bound has Bind, and you bind at a Sleep. An all-day effect is always Bind (agreed; Stage + 1 bound at once). [decision] (2026-11-06; items:21-23)
- F45. A consumable states its Usage in AP from the pack. The Belt holds 3 and lowers Usage by 1, minimum 1 (agreed). [decision] (2026-11-06; items:26-27)
- F46. Mark availability with one word (Common, Regional, Rare...). Power is never a rarity: re-price or rewrite. Design well first, tag Disruptive second. [decision] (2026-11-06; items:97-101)
- F47. A long-duration effect never gives a combat bonus, except in extreme, unique cases. [decision] (2026-11-06; items:125)

### A folk and its feature (For: Talent, Action, Reaction, folk)
- F48. A folk is fixed numbers (+2 Attributes in all, +5 Health, Speed, Reach, Steadiness, Size) plus one feature chosen from three. [decision, book] (2026-12-03; folk-d:36; CH-folk:8-11)
- F49. The choice can't change later. [decision] (2026-12-21; BL:368; CH-folk:9)
- F50. All three features work in a fight and are written with a card's precision, each doing a different job (endure, protect, move, sense, strike, shrug off). None is mandatory for a class. [decision] (2026-12-03; folk-d:36, :38)
- F51. Only body and blood: what training or culture gives goes to skills, Knowledge and Skill Talents. [decision, book] (2026-12-03; folk-d:36; CH-folk:4)
- F52. No bare number, no immunity, no extra pick. [decision] (2026-12-03; folk-d:36)
- F53. An Action or a Reaction is once an encounter as the base; a passive is always on. [decision] (2026-12-03; folk-d:38)
- F54. Each is worth about one Talent pick. The +6 points a turn is a placeholder anchor, not a rule. [decision] (2026-12-03; folk-d:38; talents-d:314)
- F55. Write out a granted sense in full on the feature; Chapter 3 keeps the general rules. [decision] (2026-12-03; folk-d:54)
- F56. If it changes a result before it happens, write Interrupt, not Trigger. [guide] (`book/cards/folk-analyses.md`:277; live on Push Through)
- F57. Name the AP of a Linked Action only when it has several Versions. [decision] (folk-d:94). Overlaps wording.
- F58. Folk Arts: three or four a folk, a separate list, never an upgrade of the level 1 pick, may work outside a fight. Requirements count invested skill points, not the total. [decision] (2026-12-03; folk-d:40-44). Dim-light Sight is one (CH-folk:99).

### A Skill Talent or out-of-combat ability (For: Talent)
- F59. Write tools, not procedure. "A journey" or "a settlement" stays open. Lucas: "Non combat mechanics are never going to be super tight and thats alright, it allows liberty, creativity." [decision, book] (2026-12-03; skills-d:186; CH-skills:6)
- F60. Nothing usable in an encounter, and no mix with Combat Talents. [decision] (2026-12-03; skills-d:21; talents-d:187)
- F61. Never forbid: anyone may try without it, at a worse DC, more Banes or Doomed. [decision, book] (2026-12-03; skills-d:201; CH-skills:105)
- F62. Never remove the roll or its cost, never add a number. [decision, book] (talents-d:186, :341; CH-skills:103)
- F63. Use an approved shape: A, C, D, E, F, H, I, J, K, M or N. B, G and L are refused. [decision] (2026-12-03; skills-d:109-126; the letters are explained in `book/research/skill-talents.md` section 6)
- F64. Test the draft against the traps before showing it. [guide] (2026-12-03; skills-d:134; `book/research/skill-talents.md`:253-268). Trap 14 is out of date: C1.
- F65. Name a skill whenever you can. [decision] (2026-12-03; skills-d:136)
- F66. Write for anyone with the skill, Flavor in "you". A theme is fine, a class gate isn't. [decision] (2026-12-03; skills-d:188; 2026-12-31, premades, not merged: skills-d:212 there)
- F67. Format: prose, with only the Tiers as labeled lines. Don't repeat "outside of a fight" or "the GM sets the DC". [decision] (2026-12-03; skills-d:149, :169; `.claude/rules/book.md`:22)
- F68. Limit repeats: say how often it can be tried, and never let quick free attempts clear a lasting cost. [guide] (talents-d:187; `book/research/bypass-and-repeat.md`:27-36)
- F69. Skill Talents come at odd levels; skill numbers never come from that slot. [decision] (talents-d:191, :225)
- F70. Call the skill Spellcraft, not Arcana. Lucas: "Let's do spellcraft". [decision] (2026-12-31; premades, not merged: BL there, "THE PREMADES, CHECKED"). Its first Skill Talent, Sour Milk, is there too.
- F71. Change a Skill Talent in two files together: CH-skills (the source) and `book/cards/stage0/skill-talents.json`. [guide] (that file's `_about`)

### What Foundry needs (For: all)
- F72. Audit what exists first. If it composes, build it in data only: `rules[]` with `ruleType` and `when`. [guide] (PROT:40, :168; CLAUDE.md "Effects gate")
- F73. If it doesn't compose cleanly, stop. Propose the smallest reusable extension and wait for Lucas. The `effects-reviewer` agent looks before he sees it and again before the commit. [decision] (2026-12-30; PROT:169-181)
- F74. Give every new option a row in `foundry/effects-options.md`; t769 fails without it. [guide] (PROT:182)
- F75. Never look for a card's name in `module/`. A card too specific to automate stays text. [decision] (2026-10-30; `MASTER-PLAN.md`:53; PROT:33; t164)
- F76. An Action holds only rules about itself. What using it does is an Effect its Version gives. [guide] (PROT:166)
- F77. Give a Reaction a `trigger` with one of the 12 listed moments and a `when`. Write the card's moment so one fits. [guide] (`.claude/rules/effects.md`:27)
- F78. Rate honestly in the card's `automation`, and name what is by hand in `automationNote`. Gold: all runs, every limit checked. Silver: one limit or minor part by hand. Bronze: a main part by hand. [guide] (`foundry/automation-ratings.md`:8-13; `book/cards/README.md`:68)
- F79. Keep names unique among cards, and never repeat a core field in an extra (t177). [guide] (`book/cards/README.md`:18, :74)
- F80. Know what has no rule yet: a number from what just happened, something when an Effect ends, "the next 3 Strikes", changing a damage type, a new trait, damage type or weapon property. [guide] (`wiki/limits.md`:5-10)
- F81. Some buttons are built from the card's words: after a wording change, compare the built packs. [guide] (`.claude/rules/cards.md`:21)
- F82. Set when gear gives its rules (worn or held) in Foundry too, or it gives nothing. [guide] (`wiki/troubleshooting.md`:13)
- F83. Weapon rows and armor for Foundry are in `foundry/twod12/tools/content.mjs` (:247-252, :263, :283), apart from the book's tables: change both. [guide]
- F84. After a card: `build_rules.py`, the tests, the packs. [guide] (`book/cards/README.md`:109-112). Give a new item its own painted icon. (premades v0.1.84, not merged)

## 2. Replaced: looks current but isn't

- R1. Technique band "a Basic Attack to a third more" (25 to 33 points) → F18 (2026-12-18). Old text: bows, swords, knives:99 and :132.
- R2. First drafts of the Techniques → `book/cards/stage0/gear.json`. Old text: bows:775, swords:342, knives:161, shields:43-44, picks:248 (Hammer Then Beak at 2 AP; now 3 AP) and picks:312 (Raven's Beak without its Requirement).
- R3. Mattock Tier 3 `1d8!` → `1d6!` (2026-12-18; `weapon-worth.md`:13). Old text: picks:279.
- R4. Group Mastery with gates 6 and 11, and Expert / Master → one Mastery, 10 / 20 / 30 / 45 / 60. Old text: items:57, bows decisions 2, 8 and 10.
- R5. Armor Defense by class, Ward Defense with the Power Modifier → 11 and 12 plus Defense points (BL:583). Old text: armor:14, :27-30.
- R6. One passive plus one armor Reaction → passives only (2026-12-14). Old text: armor:9, :42-47, :65.
- R7. Draining as "1 less Surge at the start" → probably the book's newer text (CH-gear:271), but no decision for it was found: C10.
- R8. Milanese Harness "no enemy can move through your space" → becoming Bloodied doesn't knock you Prone (CH-gear:311, :362). Old text: BL:662, armor:136 and :164. It seems to come from the Grit trial (2026-12-31; `foundry/foundry-backlog.md`:44), so it may move with it.
- R9. Free changes on a Rest in Stage 0, folk feature and retraining included → none (2026-12-21; BL:368). Old text: talents-d:226 (T8), skills-d:16, folk-d:86 and :98.
- R10. An Art from a skill raised at that level → any skill's list or your folk's, with requirements (2026-12-03; folk-d:42). Old text: skills-d:74, :76.
- R11. Dim-light Sight among the folk's fixed numbers → an Art (folk-d:62; CH-folk:99). Old text: folk-d:58.
- R12. Draft folk texts (Stone Blood at Bloodied, Rooted Line +1, Push Through that delays) → `book/cards/stage0/folk.json`. Old text: folk-d:48, folk-analyses.md up to :284. Its summary table (:250-264) prices the old drafts.
- R13. Starting Armor by class → none (2026-12-23; BL:331). Old text: armor:51-58.
- R14. Prices in DE (1 AP = 5.8 DE) and the armor price bands → the unit is gone, and armor has "No pricing yet" (armor:39). Old text: items:17, :23, :57.
- R15. `foundry/automation-ratings.md` as the list of ratings → the card's own field since v0.0.871 (its own note, line 9). The `_about` of `folk.json` ("every one Bronze") is stale too: nine of its ten are Gold, Sharp Eyes is Bronze.

## 3. Contradictions

- **C1. Undefined words in a Skill Talent.** `book/research/skill-talents.md`:268 (trap 14) and skills-d:119 ("settlement" and "your trade" need a rule) against skills-d:186 and CH-skills:6 (words left open on purpose). Depends on it: whether a reviewer rejects good drafts. Recommend: trap 14 becomes "does it give an example?". **Clear:** his decision of 2026-12-03, now in the book.
- **C2. Do folk features ask or happen?** BL:630 (open): a folk keeps at most one button, and free once-a-fight features that answer a moment happen by themselves. Live: Push Through, Rooted Line and Unbound Mind are 0R Reactions, and the Human has two 0 AP Actions; folk-d:38 allows Actions and Reactions. Depends on it: the shape of every new folk feature. Recommend: keep the cards and apply it to new folk only if he still wants it. **Lucas.**
- **C3. A property on 2 or 3 weapons.** BL:703 (2026-12-08) against the model rows: Unassuming is only on the Nadziak, Relocate only on the Mattock, Shove only on the Round Shield, Trip on no model weapon (CH-gear:39-41). Unassuming was approved after the rule (picks:117). Depends on it: when a new property is allowed. Recommend: count the weapons planned in every group, and name them in the proposal. **Lucas.**
- **C4. Two-handed weapons.** The rule is +4 a Tier over ranged (2026-11-12). The Longsword and the Mattock come out 13% and 16% over the one-handers and bows (`weapon-worth.md`:12). Those worths rest on judged property prices. Depends on it: every two-hander to come. Recommend: say if a free hand is worth more than 2 a Tier, or keep the pair as the real level. **Lucas.**
- **C5. One bare number per armor list.** armor:95 against Medium's two (Brigandine: Resistance Pierce 1; Lamellar: Blunt 1; CH-gear:332-336). Recommend: write the limit as "one kind of number a list, split by subtype if needed". **Clear:** armor:141, the same day, made Medium's Resistance two armors.
- **C6. May an item raise a Defense?** items:15 (agreed, 2026-11-06): no, except a narrow +1. CH2:334 (2026-12-15): items add up to +2 on a value, with a ring giving +1 to every Defense. Depends on it: every ring, charm and enchantment. The cap is **clear** (the book is later). What one item may give, and if +1 to all Defenses is a real item or only an example: **Lucas.**
- **C7. "One folk feature".** CH-folk:9 and folk-d:36 against CH-folk:54: every Dwarf also has Born to the Weight (BL:189, :240). That he wants it is **clear** (later). Not said: if a second folk may have such a line, and what it pays for it. Recommend: an exception, allowed only against a cost in the folk's numbers. **Lucas.**
- **C8. Gap Thrust.** BL:202 (open): "too circumstantial", to be reworked in the price pass (agreed 2026-12-25). The live card is unchanged, and the Ruler now puts it in the band (+18% at Arms +2; `technique-worth.md`:21 has +6% at Arms +4). Depends on it: whether it can be a model. Recommend: don't teach from it. **Lucas:** close the item or rework the card.
- **C9. Where the band is written.** CH-gear, the book and the bow, sword and knife records don't carry F18; only BL:531 and the later records do. No one contradicts it, but a maker who starts from the bows gets R1. **Clear:** 2026-12-18; the new guide should state it.
- **C10. What Draining costs.** armor:89 (2026-12-14), BL:660 and `book/decided.md`:19: start with 1 less Surge. CH-gear:271 and the glossary (`09-glossary.md`:79): the first Surge spent on a spell in each encounter costs 1 more. Foundry still does the first (`foundry/twod12/module/config.mjs`:400). I found no dated decision for the second. Depends on it: every Medium and Heavy armor, and any caster in one. Recommend: keep the book's text, which costs nothing to someone who casts no spell, then correct `decided.md` and Foundry. **Lucas.**

## 4. Gaps

- G1. Magic items: no rule in the book, no card format, no price in the Ruler's points, no conversion from DE.
- G2. Wards and Ward values, Special Materials, donning times, armor prices (CH-gear:260); weight and prices wait for the equipment pass (BL:331).
- G3. Disarming a creature or breaking a weapon (CH-gear:139).
- G4. Unlocks at 20, 30, 45 and 60, and every Advanced and Exotic weapon (CH-gear:243).
- G5. No decided price list for properties. The Ruler's are mostly marked [judgment]; Shield 1 is "the widest guess".
- G6. No example Art and no anchor for one; F58 compares folk Arts with skill Arts that don't exist.
- G7. No price for a Skill Talent, only traps. Nothing says if it applies to a Lead Check its owner doesn't roll (`research/skill-talents.md`:274).
- G8. Folk: nothing on Small or Large ones, or on what +2 / +5 costs against Speed and Steadiness. Growth by Stage is only an idea (folk-d:50).
- G9. Two weapons: nothing decided on what may lower the off-hand Banes. `book/decided.md`:94 lists dual wielding as open.
- G10. Foundry: no written steps for adding a weapon or an armor. The Item name and its +2 cap were not built (`foundry-backlog.md`:838).

## 5. Good examples

- **Seizing Cut** (Arming Sword, `gear.json`): its effect comes from the weapon's own advantage, the empty hand, and it sits in the band.
- **Raven's Beak** (Mattock, `gear.json`; picks:452-471): a Requirement that earns the top of the band, compared with a Basic Attack in the same circumstance.
- **The Nadziak's row** (picks:88-136): the best record of the process. Level first, then properties paid for in the row, options shown, his answer quoted.
- **Corslet** (CH-gear:351): an armor passive in one line. Two named Actions, 1 Bane, no button.
- **Look at Me** (CH-skills:108): the book's own example shows the same scene with and without the Talent, so F61 is easy to see.

## 6. Not read

- In full: the class and bestiary records, the spells, most of bows decisions 3 to 12, the sword options, `folk-analyses.md` card by card, items Part 3, `book/rules-src/README.md`.
- The backlog beyond searches and the entries cited. The clone is shallow, so git gave no dates for R7 and R8.
- `content.mjs` beyond searched lines; the recipe texts in `foundry/effects-recipes.md`; `wiki/first-kit.md` and `kit-text.md`. F80 and G10 come from the documents, not from the code.
- Nothing was built, no test was run and Foundry wasn't opened. I ran only the Ruler's `verdict` and `weapons`.
