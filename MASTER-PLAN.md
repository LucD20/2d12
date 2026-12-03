# 2d12: master plan

**Rewritten 2026-11-25 as the current order only** (the cleanup audit, pass 2). The plan as it stood, with every finished pack and the orders of 2026-10-31, 2026-11-11 and 2026-11-18, is in `archive/old-notes/MASTER-PLAN-to-2026-11-25.md`, word for word. How a pack is run, and every standing rule, is in `CLAUDE.md`. **Keep this file short: strike a line when it is done and move it out, don't layer a new order on top.**

Rule of the order (Lucas, 2026-11-11): decide what changes the numbers before building on it; Stage 0 (levels 1 to 3) fun first. Lucas, 2026-11-25: no extra levels until level 1 feels good.

## 1. Now

1. **The action economy and the level 1 Reactions: built** (the book and Foundry v0.0.535, 2026-11-27): 4 AP regained at the end of the turn, no Reaction Point, a repeated At-will [Strike] Doomed, the eight rebuilt Reactions, Hit and Run removed; then (v0.0.536) Favored and Doomed no longer count as Boons or Banes and the review's approved rows (`book/rules-backlog.md`, the top section). **Playtest 12 is played** (`book/playtest-12.md`); its notes and the Arms Modifier are built (v0.0.541). **The fight's length is decided and built** (v0.0.542: every creature's Health ×1.1, every damage line about ×0.9; `book/bestiary-design.md` L1 to L4). **Playtest 13 is played** (`book/playtest-13.md`: 3.0 rounds, 1.7 Rally Points a PC; Lucas: "I think we nailed it"). Its Reaction bugs are fixed (v0.0.543); the bug pass after it is built (v0.0.582: the late regain, the double delete, the Evade through a Bloodied enemy, part of the Encounter Log). **Playtest 14 is played** (`book/playtest-14.md`: three Orc Warriors and two Grave Wisps, CV 400: 4.1 Rally Points a PC, Deadly, on ordinary dice). **Playtest 15 is played** (`book/playtest-15.md`: Deadly on luck both ways). **Playtest 16 is played** (`book/playtest-16.md`: four Orc Warriors, 2.6 Rally Points a PC, Hard, the count's number). **Decided:** a Rally Point of a third (v0.0.583), the length kept. **Next:** more playtests to set the bands' edges, and Lucas's answer on the normal fight's line-up (`book/bestiary-design.md`, "Playtest 14 against the decisions"), then its Foundry notes (`foundry/foundry-backlog.md`, "PLAYTEST 14"). **Waiting its turn:** the classic HP display (Lucas, 2026-11-07; `book/rules-backlog.md`, "OPEN ... classic HP"; it would reword Dying Flare's trigger to "the wisp's Health reaches 0"). **After Stage 0:** Foundry's complete redesign (Lucas: a path search, Push's Tab, his other Foundry notes).
2. **The cleanup audit** (`book/audit-2026-11-25/`): answered and applied (the book, Foundry v0.0.520 to v0.0.527); 5 questions still held for Lucas (`work-order.json`, `do: "hold"`).

## 2. The Bestiary (`book/bestiary-design.md`)

1. The four ranks' numbers: retuned (v0.0.527, then v0.0.542 after playtest 12: Health ×1.1, damage ×0.9); playtest 13 hit the aim (3 rounds, 1.7 Rally Points a PC). The small creatures' attacks: answered (2026-11-28: the numbers stay; a PC's Tier 1 does something, an enemy's may be empty, a suggestion: `class-charter.md` rule 23). **Playtest 14 played** (a different encounter, `book/playtest-14.md`: Deadly on ordinary dice; the count says CV 400 of Standards and Grunts costs about a fifth more than the old line-up). **Next: Lucas's answer on the normal fight's line-up and what moves** (`bestiary-design.md`, "Playtest 14 against the decisions"); **Playtest 15 played** (`book/playtest-15.md`: Deadly on luck both ways; the count holds with the party's real damage), **Playtest 16 played** (four Orc Warriors: Hard, 2.6, on ordinary dice). **Decided after it (2026-11-30):** the length stays at about 3 rounds; a Rally Point heals a third of the Health Pool (v0.0.583); no enemy or PC Health change. **The bands are decided (2026-12-01): a share of the party's Health taken** (Easy 25%, Normal 45%, Hard 55%, Deadly above; v0.0.598). **The budget (2.3): the Encounter Score is in the book** (2026-12-01: (T² + Q) ÷ 2N², tested against the playtests; Chapter 14; Foundry shows it in the combat tracker since v0.0.600). An area is priced as two targets; Minions past one a PC count 0.15 (decisions 2 and 3, 2026-12-01). Left of the budget: the fights a day (to confirm at the table), the Boss's cap (with the Boss), what an NPC of an earlier Stage counts for; the Minion's 0.3 to watch. **Foundry (2026-12-01): the Situational tab rebuilt (v0.0.591 to v0.0.593); the trait keys renamed (v0.0.594); the "X Turn" tracker built with the End of Turn line's bug fixed (v0.0.595, from `foundry/mockups/turn-tracker/`), next: Lucas's checklist on it.** **Much later (Lucas, 2026-11-28: "so specific"):** an NPC losing its weapon, with the loot sentence.
2. The Boss (parked; three proposals are in the record).
3. The budget: the CV of an easy, a hard and a deadly fight, the caps, the party's size, the fights a day.
4. ~~Roles; the ratings~~ **decided (2026-12-01):** three ratings (Low / Moderate / High) with the CV computed; six roles as jobs and labels, no presets (Chapter 14). **The pricing is decided** (Chapter 14 "Pricing what a creature adds": one Reaction and one Feature free, extras by the square root of what they add, the condition riders' values as a margin, r/w out of the CV). Watch: the Goblin Sneak's CV (30, the method says 39) and the Minion's 0.3. **Speed is a rating** (decided 2026-12-03: Low 4 / Moderate 5 / High 6, ±5% on the CV a step; the ratings table one row a property, the CV by adding percentages; Chapter 14's step-by-step guide with the Wolf). The Grave Wisp CV 55 (Lucas; Foundry to follow). Speed capped at 3 to 8; no cap on extras (a higher level gives more, priced when level 2 exists).
5. More creatures; how a level 2 or 3 creature is written (options, never numbers); the list of Tags.
6. Foundry, once the numbers hold: the NPC Builder tab on the new rules; the ruler and the SIM unfrozen.

## 3. The core rework's rest (`book/core-rework.md`, section P)

- Batch 5's other pieces (the level 2 Escalation 3 abilities, the pace, Smite in dE, the Apex): when level 1 runs well at the table.
- Later in its list: the Modes at the class passes (H3), Wounds (C7).

## 0. Before anything is built (2026-12-02)

1. **Done: v0.0.612** (the merge pack), **v0.0.613** (pack 613, released from `pack-613`: playtest 24's fixes and the cards decided on 2026-12-02, the book first) **v0.0.616** (pack 614: the checklist on v0.0.615, C1 to C22) **v0.0.617** to **v0.0.629** (the checklists on v0.0.616 to v0.0.619, his notes and four mockups, an [HT] area's turn-cycle counted from the hit; HANDOFF has the summary). **Playtest 25 played and reviewed** (`book/playtest-25.md`), its answers taken and its fixes built in **v0.0.631**. **Next: I4, the Situational tab from data (Lucas: "Yes"; designed step by step with him per EFFECTS-PROTOCOL step 3, nothing built before he approves its shape), then playtest 26** (Cinder Stride on Kaela, Binding Light's 3 AP Version, Hide's Bane).
2. **Open from playtest 24:** B14's two lines (Dying Flare's Tier 2 line, the last turn's [AP 4/4]: Lucas sends the `[twod12 B14]` console lines); B2 and turn-tracker if the checklist fails them again; Terrain control (Talents, spells).

## 4. Then, in this order unless Lucas says otherwise

Lucas, 2026-12-03: level 1 first, completely set, before anything that starts at level 2.

1. **Level 1's open pieces:** the Situational tab from data (I4); playtest 26 (Cinder Stride and Binding Light's 3 AP Version not tried yet); the Bestiary's open rows (section 2: the budget, Speed's price; the Boss and more creatures much later, Lucas 2026-12-03); level 1's Skill Talent waits on Skills (item 4).
2. **Magic's playtest kit: done** (the Sorcerer: Fire Bloodline, `book/cards/sorcerer-redesign.md`; Foundry v0.0.604 and v0.0.613; played in playtests 23 and 24). The rest of magic (ranks, Overcast, armor, Overreach, held magic, summons) after playtest 25.
3. **The weapon line** (much later, Lucas 2026-12-03): the next weapon group, the bows' way (a record, a reading page, one decision at a time).
4. **Skills** (D3; `book/roleplay-skills.md`), then items and economy (`book/items-economy.md`).
5. **The progression's shape is decided** (2026-12-03, `book/progression-map/index.html`, talents-design T18 and T19: class upgrades two at levels 4, 8, 12, martial Surge uses among them; no ability stops the dice). **Combat Talents** (they start at level 2, `book/talents-design.md`), the class upgrade lists, then progression: levels 2 and 3, Stage 1 and the Apex at level 4. Only once level 1 is set.
6. The chapter reviews; the rest of the expedition loop after real play.
7. Much later: base building, mounts and vehicles, Quick Build.

## 5. Standing work, done when a file is touched

- An old Foundry dialog becomes a pick window or the bottom bar; an old plain chat line becomes a `sysCard` or `sysLine` (the lists: `foundry/foundry-backlog.md`).
- **A card is automated with general settings Lucas can see and edit on the item, never with code that looks for the card's name** (Lucas, 2026-10-30; test t164 fails on a card name in `module/`). A card too specific to automate stays text.
