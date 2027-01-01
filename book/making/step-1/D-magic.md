# D. Magic: making a spell, in and out of combat, and a caster class's magic

> **Checked 2027-01-01: read `R1-check-A-C-D.md` beside this.** It corrects some lines below, and it wins.

Read 2027-01-01, at v0.1.80. Short names: **Ch10** = `book/rules-src/10-magic.md`; **MD** = `book/magic-design.md` (its decision number in brackets); **DEC** = `book/decided.md`; **OOC** = `book/magic-out-of-combat.md`; **DRAFT** = `book/magic-rules-draft.md`; **RB** = `book/rules-backlog.md`; **SP** / **SO** / **WI** / **KI** = `book/cards/stage0/` `spells` / `sorcerer` / `witch` / `kineticist.json`; **OS** = `ooc-spells.json` there. In MD and OOC "rank" and "level" mean today's Affinity (a caster's) or Circle (a spell's).

## 1. Current rules

### What a spell is and how its bar reads
- **D1.** Write a spell as a [Power] Action with [Spell], one Path and one School, and the Affinity it needs in each on its bar: "Fire 1 • Evocation 1 · Round · 2 AP". The caster needs both. [decision + book] (2026-11-18; MD:40, 51 [5, 16]; Ch10:9-11). For: spell
- **D2.** More than one Path or School is for a rare spell. The caster needs every Affinity it writes, and it is a spell of each word. [decision + book] (2026-12-23; MD:180 [144]; Ch10:11). For: spell
- **D3.** Say **Affinity** for a caster's number and **Circle** for a spell's (the higher number it writes, Heighten included). Never "rank" or "level". Don't print the Circle; casting checks the Affinities, never the Circle. [decision + book] (2026-12-30; RB:88; `.claude/rules/magic.md`; Ch10:54, 64-66). For: all
- **D4.** An Affinity or a Circle is never a number on a roll or a DC. Affinity stops at 6. [decision + book] (2026-11-18, 11-19; MD:53, 141 [18, 105]; Ch10:54). For: spell, class, Talent
- **D5.** Don't print [Magical], [Handle] or [Incanted]: [Spell] brings them. Print Subtle, Subtle (I) or Subtle (H) to remove hand and voice, voice alone, or hand alone. Only full Subtle hides the casting. [decision + book] (2026-12-15, 12-23; RB:597-599, 319; `07-traits.md`:36, 100, 118; Ch10:77-79). For: spell
- **D6.** Print [Focus] on a spell that needs concentration: most, not all. It has no rule of its own yet; enemies and Talents may key on it. [decision] (2026-11-19; MD:121 [85]; RB:108). For: spell, Talent
- **D7.** The School doesn't decide Strike, Save or neither: the card does. [decision] (2026-11-18; MD:43 [8]). For: spell
- **D8.** A spell takes the ranged rules only if it prints [Ranged]. With neither [Ranged] nor [Melee] it is cast freely while Engaged. [decision + book] (2026-11-19; MD:144 [108]; Ch10:85). For: spell
- **D9.** A spell meant to reach far prints three distances, usually 6 / 12 / 18, and has [Ranged]. One number is a normal range only. [decision + book] (2026-12-02, 12-23; MD:174, 192 [138, 156]; Ch10:87). For: spell
- **D10.** A Save spell follows Chapter 1's Save Actions: the DC is the caster's Power DC and doesn't move. [decision + book] (2026-12-23; MD:184 [148]; DEC:17; Ch10:13, 87). For: spell
- **D11.** A Divine card is not a spell and nothing that reads [Spell], a Path or a School reads it. [decision] (2026-11-18, 11-19; MD:47, 130 [12, 94]; Ch10:9). For: class, Talent

### Choosing the Path and the School
- **D12.** Pick the Path by what the magic is made of. Its usual damage is a default, not a limit: Fire Fire; Air Electricity, Thunder; Water Cold; Earth Blunt, Slash, Pierce; Astral Force, Psychic; Death Unholy; Nature Poison, Pierce; Veil false damage (C1). [decision] (2026-11-18, 11-19; MD:85, 131, 720 [50, 95]). For: spell
- **D13.** A Path's usual condition is a writer's guide, and any spell may use another: Fire Lingering, Air Pushed, Water Hindered, Earth Prone, Astral Dazed, Death Daunted, Nature Immobilized, Veil Pressed. [decision] (2026-11-18, 11-19; MD:58, 100, 127 [23, 64, 91]; DRAFT:25-34). For: spell
- **D14.** Sort the School in this order, first yes wins: brings a creature or thing, Conjuration; answers or stops something, Abjuration; (being held never decides: Lucas, 2027-01-01); lays an effect on a creature, a place or a thing, Enchantment; its main effect is damage, Evocation; else a body or the ground, Alteration, a mind or the senses, Thaumaturgy. [decision] (2026-11-18; MD:101 [65]; DRAFT:38-44). For: spell. See C4
- **D15.** A spell needs no damage and no condition as such: it may be only one of them, or something of its own with its rules on the card. It should aim to be unique, cool sounding and arguable outside a fight. [decision] (2026-11-18; MD:59, 69, 84, 87 [24, 34, 49, 52]). For: spell
- **D16.** The class charter does not bind a spell: magic's only charter is its own limits. The book's rules and the card Structure still apply. [decision] (2026-11-18; MD:82 [47]; `.claude/rules/magic.md`). For: spell
- **D17.** Key a spell on what any creature can have (a Resistance), not on a Tag. [decision] (2026-12-20; MD:699). For: spell

### The limits of magic (a card passes one only when it says so)
- **D18.** No spell restores Health; it can give Guard. Spells that remove Wounds wait for the Wounds tables. Bringing back the dead is to exist, heavily limited; don't write it yet. [decision] (2026-11-18, 11-19; MD:71, 129, 141, 711-713 [36, 93, 105]). For: spell, Talent
- **D19.** No spell takes a whole turn from a PC, a Standard or an Elite. Some may be stronger against Minor enemies. Charmed: can't target the charmer with a harmful Action. Control: one Action. Confusion: the next Strike must target the nearest creature. [decision] (2026-11-18; MD:74, 712 [39]; DRAFT:150). For: spell, creature
- **D20.** An area never grows through Overcast: a bigger area is another spell. A Talent may open it later. [decision] (2026-11-18; MD:97 [61]; DRAFT:109). For: spell
- **D21.** [Illusion] cards: write the exact trigger, Save or roll, and end; no free disbelief. Barriers and fog are [OT] for everyone, caster included, and once pierced step down at most to Obscured; they go only in unoccupied squares; no Blinded or Half-Blinded without a Save. A decoy says whether it Flanks and that it isn't a creature. [decision] (2026-12-28; `.claude/rules/magic.md`; `07-traits.md`:48). For: spell

### Frequency and Surge
- **D22.** An ordinary spell costs no Surge. Print 1 to 3 ("2 AP · 1 Surge") only on one that is stronger; a higher Circle that is merely different costs none. [decision + book] (2026-11-18; MD:105 [69]; Ch10:95). For: spell
- **D23.** A spell that bends a rule is costed by four questions, not by points: what it touches, how long, who, can an enemy answer it. One expensive answer is 1 Surge, two are 2, three or more are 2 and Encounter, or a redesign. One that gives AP never gives more than it costs. Price its damage, Guard and conditions as usual. [decision, unplayed] (2026-12-22; MD:176-177 [140, 141]). For: spell. See C3
- **D24.** Encounter Zenith and Daily Zenith spells start at level 3, are new and stronger, and may also print Surge. The class's level list gives the uses. No level 1 card becomes one. [decision + book] (2026-12-28; RB:726; Ch10:98; `02-turns.md`:366-376). For: spell, class
- **D25.** High Circles hold both new things to do and the big classics; a big one prints Surge. [decision] (2026-12-22; MD:179 [143]). For: spell

### Overcast and Overreach
- **D26.** Put Overcast on its own line: the shared stretches the card allows, then its own ("+1 Surge: ..."). Each costs its Surge and 1 spare Affinity of its own: School for Carry, Echo, Safe; Path for the card's own. Write "each" if one can be bought again. [decision + book] (2026-11-18 to 12-02; MD:140, 170, 173 [104, 134, 137]; Ch10:104-112). For: spell
- **D27.** Carry is +2 squares on every band; Echo +1 round on every duration in rounds; Safe makes the damage, and only it, hit enemies alone. List each only where it was priced for that card. [decision + book] (2026-12-02; MD:171, 173 [135, 137]; Ch10:106-108). For: spell
- **D28.** Don't list Heighten: every spell has it. [book; DEC credits Lucas, 2026-12-28] (Ch10:109; DEC:27). For: spell
- **D29.** "+1 creature" is never a shared stretch, only a spell's own, with its own price, because it can double a one-target spell. [decision] (2026-12-01; MD:171 [135]). For: spell
- **D30.** Overcast has no cap but the Surge held and the spare Affinity. [decision + book] (2026-12-31; MD:197 [161]; RB:18). For: spell
- **D31.** Overreach is a line on a few spells. It writes what it buys and its whole price, usually exploding Nonlethal Resolve damage, the same at every Stage. It may pass one limit of magic, once, and says so. The general part is in Ch10: don't repeat it. [decision + book] (2026-11-18, 11-19; MD:93-95, 141 [57-59, 105]; Ch10:130-132). For: spell

### Spells that last, summons, counters
- **D32.** Three ways to last: a count of rounds (the usual one), [Woven] (one held at a time), [Sustained] (1 AP a turn). Held spells end on Strained, on Down, at the encounter's end, or by choice for 0 AP. [decision + book] (2026-11-18 to 12-31; MD:64, 68, 183, 188 [29, 33, 147, 152]; RB:63; Ch10:136-141). For: spell
- **D33.** On a held card write "while woven" or "while sustained", never "while held". [decision] (2026-12-28; `.claude/rules/book.md`:23). For: spell
- **D34.** Don't write a [Sustained] spell cast as a Reaction without asking Lucas. [decision] (2026-12-23; MD:189 [153]). For: spell, Reaction
- **D35.** "Casting it again ends the earlier one" is Chapter 3's rule for areas and placed effects: don't print it. Print [Unbound] when Dismiss must not end it. [book] (`03-movement.md`:491; `07-traits.md`, Unbound). For: spell
- **D36.** One Summon spell for each Path, each Path 1 • Conjuration 1, [Sustained], one summon at a time: a Minion of the caster's Stage, 3 AP, no Reactions, built on a Rest. It never Flanks, summons, heals or uses Rally Points. [decision + book] (2026-11-18, 11-19; MD:79, 98, 730 [44, 62]; Ch10:146-156). For: spell
- **D37.** Counter is only a comparison of Circles; the card says what happens, on every Tier. Eclipse is the general counterspell; each Path gets its own later. 1 Circle higher can be tried, Doomed, a Tier 3 counting as a Tier 2, and only by a card that rolls. [decision + book] (2026-12-30, 12-31; MD:135 [99]; RB:74, 90; Ch10:117-126). For: Reaction spell
- **D38.** Who casts and on whom is always noticed, with an Area or no target too: print Subtle on a spell meant to be hidden. [decision + book] (2026-11-19, 12-23; MD:133, 190 [97, 154]; Ch10:79). For: spell

### Outside a fight
- **D39.** A combat spell can't be cast outside an encounter, nor an Out-of-Combat Spell inside one. Write two cards if both are wanted. [decision + book] (2026-12-23; MD:196 [160]; Ch10:160). For: spell
- **D40.** The test: does it open a way, or solve it right away? Magic changes what is possible, never does what a skill does and never gives a bonus to a Check. The Check that follows belongs to whoever is best suited. [decision] (2026-11-19; MD:150, 154 [114, 118]; MD:716). For: out-of-combat spell, Talent
- **D41.** It works at its base with a printed limit that leaves the obstacle standing, and can name a skill's Check to do better (rolled, never Routine). Surge is spent and the casting noticed whatever the result. [decision + book] (2026-11-19, 12-23; MD:151-152, 187 [115, 116, 151]; Ch10:166, 172). For: out-of-combat spell
- **D42.** Its bar has one Path or one School, or both. 10 minutes to cast unless the card says otherwise, 0 to 3 Surge: none for the narrow ones, some for those that open a large way. [decision + book] (2026-11-19; MD:161, 163 [125, 127]; Ch10:164-172). For: out-of-combat spell
- **D43.** No Overcast there. Print its own "+1 Surge" line and, if wanted, a line a higher Affinity unlocks ("Fire 3: ..."), which may lower the price. [decision + book] (2026-11-19; MD:160, 162 [124, 126]; Ch10:172). For: out-of-combat spell
- **D44.** Write it in three scales: touch, 10 squares, within sight; one creature or thing; 10 minutes, an hour, until you complete a Sleep. A camp, a place you have been or "it stays" only where the card says. [decision; "complete" is the 2026-12-30 fix] (2026-11-19; MD:160 [124]; OOC:207-215; RB:83). For: out-of-combat spell. See C6
- **D45.** A Path works only on its own stuff; a School keeps its edge: Evocation nothing lasts, and it is loud; Alteration what can be attempted, never how well; Enchantment never a number in a fight; Conjuration can't fight; Thaumaturgy never decides for a mind; Abjuration warns or bars, never harms. [decision] (2026-11-19; MD:159 [123]; OOC:183-203). For: out-of-combat spell
- **D46.** The ten scene-breaking families (the dead, truth, finding, charm, domination, travel, shelter, food, hiding, opening) follow OOC's table. Once and partial gives a lead; repeatable and certain ends the scene. One that could skip a whole scene is **Lost**: the GM hands it out. [decision + book] (2026-11-19, 12-29; MD:164 [128]; OOC:248-263; Ch10:164). For: out-of-combat spell
- **D47.** When a fight starts, a lasting one keeps its light, the breathing it gives and what it made or moved; it gives no number, Cover, Wall or terrain. One lasting spell at a time. None makes a Rest safe. [book] (2026-12-30; Ch10:174-178; RB:79). For: out-of-combat spell
- **D48.** Small Magic is flavor for each Path: no Boon, no Check replaced, no use in a fight. [decision + book] (2026-11-19; MD:155 [119]; Ch10:180-193). For: class, spell

### A caster class's magic
- **D49.** Spells belong to the grid, open to anyone with their Affinities; the class owns **how you cast** (Fireblood and Stoke, the hexes, the Gates). [decision] (2026-11-18, 12-01; MD:56, 167 [21, 131]; `sorcerer-redesign.md`:34, 44). For: class
- **D50.** The class opens Paths and Schools at Affinity 1 and the player knows one spell for each point of Affinity. Spells given by name don't count. No swapping after picking. [decision + book] (2026-12-21, 12-23; MD:195 [159]; RB:366-371; Ch10:45-50). For: class
- **D51.** Give the class's own spells [Innate] when a player might lack their Affinities. A stretch still needs spare Affinity. [decision + book] (2026-12-01; MD:169 [133]; Ch10:73). For: class
- **D52.** No Hallmark Reaction and no Power Basic attack: Reactions are grid spells. [decision + book] (2026-12-01; MD:172 [136]; `sorcerer-redesign.md`:41; `05-characters.md`:44). For: class
- **D53.** From level 2 the class has a hook: once an encounter, +1 Escalation, which is also 1 Surge. At level 2 a caster also picks a Combat Talent and an Out-of-Combat Spell. [book] (2026-12-30; RB:78; `17-sorcerer.md`:27; `21-witch.md`:97; `20-kineticist.md`:160). For: class
- **D54.** A caster's round 1 should be at least 90% of a weapon user's; balance to a class's overall power, never to another class's card. [standing note, 2026-10-29; used 2026-12-01] (MD:198; `sorcerer-redesign.md`:35, 46). For: class. Measured values are anchors
- **D55.** A Talent may open a Path or a School or give a spell; it never raises an Affinity. A Talent that modifies the next spell has [Spellweave] (one a casting). [decision for the first; book for the trait] (2026-11-18; MD:52, 54 [17, 19]; `07-traits.md`:104). For: Talent
- **D56.** An NPC's Affinities are the highest its spells write, unless its entry names more. It starts with 1 Surge and gains 1 a round; with no spare Affinity it can't stretch. [decision + book] (2026-11-18, 12-24; MD:108 [72]; RB:234-236; Ch10:100; `14-bestiary.md`:239, 415). For: creature

### How the work is done
- **D57.** A new word gets its rule before the first card uses it. Spells come a few at a time; every batch gets an independent audit against the record and the book before Lucas sees it. [decision + guide] (2026-11-18; MD:28; `.claude/rules/magic.md`). For: spell
- **D58.** No live spell is settled: use one as a form, never as an argument. [decision] (2026-11-19; MD:120 [84]; Ch10:5). For: spell
- **D59.** Average first, then dice that fit the Flavor (`book/dice-guide.md`). [decision] (2026-12-28). For: all

## 2. Replaced: looks current but isn't

| Old rule | Replaced by | Where the old text still stands |
|---|---|---|
| A casting's Overcast is capped at Escalation minus 1 | No cap (2026-12-31, D30) | MD rows 20, 43, 67, 70, 104; MD:513; RB:326 |
| Held magic ends on **Bloodied** or Strained | Strained or Down (2026-12-31, trial; RB:63) | DEC:31; DRAFT:126; MD rows 28, 44; MD:365, 480; `talents-design.md`:83 (summons) |
| "Nothing counters a casting"; a counter is a Talent tree | Eclipse is a grid spell (2026-12-30, D37) | `talents-design.md`:87; MD:484-507; OOC:36 |
| An instant battle spell can be cast outside | None can (2026-12-23, D39) | OOC:27; MD rows 71, 87, 124 |
| Paired picks: each spell pick also gives one for outside | The class's level list gives them (2026-12-30; RB:79) | MD:156; OOC:175, 269 |
| Outside spells, their Surge and Small Magic wait for a session | Written 2026-12-29, reviewed 12-30 (Ch10:158-223) | DEC:15, 88, 103; DRAFT:159-162, 190; MD:196, 717; RB:324 |
| "Until your next Sleep" | "until you complete a Sleep" (2026-12-30) | DEC:42; OOC:213 |
| Spells swap on a Rest | No changing after picking (2026-12-21) | MD row 27 |
| 1 + Path spells known; two at opening | One for each point of Affinity (2026-12-23) | MD:181; `sorcerer-redesign.md`:31 |
| [Spell] acts as [Ranged] while Engaged; the caster's Boons move the DC | D8; D10 | MD rows 46, 76, 88, 100; MD:511 |
| Fork, Merge, Reach, Breadth, Hold, "step", "level", "rank" | Cut, or Carry, Echo, "stretch", Affinity, Circle | MD sections 5b to 5g |
| Only spells spend Surge; martials from level 4 | Combat Talents can cost Surge from level 2 (2026-12-30, T18) | MD:726; DRAFT:86 |
| No Talent grants Zenith uses (2026-12-08) | High-level Talents may, after playtests (2026-12-28) | RB:729 |
| Spell Snag; Glamour | Eclipse; Veil | the level 2 reports; MD |

## 3. Contradictions

- **C1. What Veil deals.** Decision: "False damage has no subtype: nothing Resists it or is Weak to it" (2026-11-19; MD:141; DEC:13). Book: the same idea is now **[Phantom]** (`04-health.md`:59; `07-traits.md`:76), and False Omen deals [R] 3d4! **Ps** with it (SP:1199), so Psychic Resistance works. Report 5 asked (its question 2); Lucas's answers don't cover it, and I found no log of Phantom replacing false damage. Every Veil damage spell depends on it. Recommend: Phantom is the kind of damage and the card may add a subtype; log it. Settles: **Lucas**.
- **C2. Armor and Surge.** Decision: Medium and Heavy start with 1 less Surge; Heavy's first spell each turn costs 1 more (2026-11-19, named 12-14; MD:116, 125 [80, 89]; DEC:19; RB:660). Book: the first Surge spent on a spell costs 1 more, and Heavy's first spell each turn 1 more "as well" (`15-gear.md`:271). No decision found for the change. In Medium, a caster who spends no Surge now pays nothing. Recommend keeping the book's, logged, with a line on whether Heavy's two add up. Settles: **Lucas**.
- **C3. Bends on AP, Strikes or Surge are "always" Encounter** (2026-12-22; MD:177; DEC:23). Live: Mirror Flicker can disrupt a Strike, and Eclipse a spell and its Surge, both **Round** at 2R · 1 Surge (SP:1482, 1336), accepted 2026-12-30 (RB:74, 80). The next counterspells depend on it. Recommend: "always Encounter" is for a bend that gives AP, Strikes or Surge or takes them away in advance; a Reaction that answers one Action follows the four questions. Settles: **Lucas**.
- **C4. Slipstream's School.** **(Withdrawn, Lucas, 2027-01-01: held isn't Enchantment; Slipstream stays Alteration.)** The order puts a held spell in Enchantment before Alteration (MD:101), and Ch10:38 says Enchantment "stays, held by its caster". Slipstream is [Sustained] and Alteration (SP:959). The other held spells fit: they bring a thing, stop something, or are Enchantments. Recommend Enchantment. The order is decided, but the card came later: **Lucas**.
- **C5. Bloodied and Strained lines.** Guide from Lucas's words: a card reads the threshold its own main damage does **not** drive (2026-12-04; `creating-features.md`:47-56). Fire Bolt and Earth Uppercut deal [V] and have a **Bloodied** line (SP:6, 612); Mind Needle deals [R] and has a **Strained** one (WI:111). The class charter doesn't bind magic (D16), so it is unclear whether this rule does. Recommend yes, fixing these three after the Grit trial. Settles: **Lucas**.
- **C6. The outside scales.** Decision: touch, 10 squares, within sight (MD:160). Live: 2 squares (Mind-Slate), 4 (Phantom Prop), 6 (Light-Stone, Shadow-Curtain), 1 and 10 miles (Waymark), and "Reach" (OS:246, 282, 318, 395, 508). Recommend: the scales are the default and a card may print another number. Settles: **Lucas**.
- **C7. Opening one word or two.** Decision: a Magic Talent opens a Path **and** a School together (2026-11-18; MD:62 [27]; DEC:15). Live: Arcane Initiate opens one of them and gives an Encounter spell without the other half; Lucas's note of 2026-12-29 plans "II" to open the other half (RB:109). Settles: **clear** (the later note), the records to follow. Overlaps Talents.
- **C8. Ch10 names a class.** "A Kineticist's open Gates let them cast..." (Ch10:164) against "no rule or example in a Core chapter names a class" (2026-12-23; `.claude/rules/book.md`:21). Move it to the Kineticist's page. Settles: **clear**.
- **C9. Thistledown solves hauling.** "light enough for one person to haul, lower, or carry with ease", 1 hour, 0 Surge, repeatable (OS:124), against "it opens a way, it never solves it" (DEC:39). Report 8 asked Lucas (its question 3); no answer is recorded. Recommend "haul or lower". Settles: **Lucas**.
- **C10. Where a caster's magic is called done.** `.claude/rules/magic.md` says "the book has only a playtest trial" and sends writers to DRAFT to write Chapter 10; DRAFT:3 says the chapter is written and the book holds the rules. Send writers to Ch10, then MD section 8. Settles: **clear**.

## 4. Gaps

- **G1. What 1 Surge buys.** No rule prices a stretch or a printed cost. Claude's three proposals are unanswered (RB:345): equal cost buys equal worth at every Circle; a stretch's Surge is worth a printed Surge; a higher spell never does a lower one's exact job better for the same price. Measured stretches are anchors only.
- **G2. When a Circle 1 spell prints Surge.** All four Reaction spells do, with Twin Sigils, Veil Wall and Frays of Sleep. Is 1 Surge a rule for Reaction spells?
- **G3. Pricing what lasts.** Nothing says what a round of [Woven], of [Sustained] or of a plain count is worth. Live pattern, no rule: [Woven] spells last 2 rounds and list Echo; [Sustained] ones never list Echo.
- **G4. When to list Carry, Echo and Safe.** Only "where it was priced". No default a School, and no word on a spell with no stretch of its own (Cinder Stride and Heat Shimmer have none).
- **G5. A Save that fails to land a [Woven] spell.** Borrowed Pace says a Tier 3 isn't held; Brittle Frost and Hollow Siphon don't. Does the casting still end the earlier [Woven] spell?
- **G6. Coverage of the grid.** No target for spells by Path, School or role. Fire, Air, Water and Nature have no Reaction spell; a Fire Sorcerer has none and nothing at Circle 1 to spend Surge on (RB:95, decided as wanted).
- **G7. How many Paths and Schools a caster class opens.** Three live answers (1 + 1, 1 + 2, the Gates), no reason.
- **G8. Words with no rule yet:** Charmed, Control and Confusion (nothing in Chapter 8), Poison as a subtype (nothing in Chapter 1), the Circle of magic that isn't a spell beyond "1 for now" (RB:98).
- **G9. Anything above Circle 1:** no spell, no Zenith, no numbers. Three names are saved (RB:105).
- **G10. Summons:** no spell, no Path options, no Minion past Stage 0; the first turn and the swapped Initiative are open (Ch10:155).
- **G11. Overreach's price.** The three live lines all cost [R] 1d6!. No guide for which spell earns a line, or a bigger price.
- **G12. Base Surge outside a fight.** All 14 live cards cost 0, so none shows what earns 1 to 3. The saved Lost spells print 1 (RB:112).
- **G13. [Focus].** "Needs concentration" has no test. The one reason on record: not on a dash, a stomp or a blast of the blood (`why-gemini-changed-it.md`:72, 99, 133).

## 5. Good examples (for their form; D58)

1. **Fire Bolt** (SP:6): the plain At-will: three distances with [Ranged], one die a Tier, Carry and one own stretch that adds a small splash instead of a second full target (D29).
2. **Arc Lightning** (SP:1078): every part of a spell on one card: [Chain], who needs Line of Effect, an own stretch, and an Overreach with its whole price.
3. **Eclipse** (SP:1336): a Reaction that does something on every Tier, covers a spell with no roll and no Save, and says what it can't answer.
4. **Veil Wall** (SP:1012): an [Illusion] that meets every guardrail of D21: unoccupied squares, a Save with each Tier's result, when the Saves stop.
5. **Camp Alarm** (OS:6): grown from Lucas's own model (OOC:227-234): base with its limit (the intruder hears it too), a skill's Check for more, a Surge line, a higher-Affinity line.

## 6. Not read

- MD's decisions: every row, but long rows cut at 720 to 1,300 characters; about a dozen to the end. Of its later sections only parts of 5b to 5d, 5l and 5m, and 7 and 8.
- `magic-*-pass.md`, `magic-overreach-lines.md`, the research files and raw reports, Air Gate's draft, the archive.
- The level 2 reports 1, 3, 6, 7 and 9 beyond a search; the Talents record beyond a search for magic.
- RB by headings, the sections on magic and searches, not whole. Foundry's code: not opened, so "live" means the card files. I ran no build, test or Ruler.
- Left to others: dice and prices, durations' wording, Talent cards, creatures' spell cards, armor.
