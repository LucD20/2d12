# Level 1 load: how many things a player must remember in a fight

**Asked (Lucas, 2026-12-14):** "I feel like action bloat at level 1 is coming back with one from folk, one from armor." The Arts were cut for bloat on 2026-11-25; since then the folk features (2026-12-04) and the armors' 0R Encounter Reactions (2026-12-08) were added. An internal audit: what does each class hold at level 1, how does it compare with the count at the Arts cut, and which pieces are likely to be forgotten.

**What was read:** only the repository, no web. Chapters 2 (Action Points, Reactions), 5, 6, 10, 11 (Folk), 12, 13, 15 (Gear), 16, 17 and 18's Skill Talents; the card data in `cards/stage0/` and `cards/basic-actions.json`; the pregenerated PCs in `foundry/twod12/tools/content.mjs`; the records of the Arts cut. Marks: [rules] is what the book says today, [count] is Claude's count from it, [judgment] is Claude's reading. **No playtest log names a folk feature or an armor Reaction** (searched `playtest-*.md`): nothing here is measured at the table. **Observations and options only; nothing is decided.**

**The short answer.** By the count used at the Arts cut, yes: **Aveline is back at 9 names** (9 then, 6 after the cut, 9 now). The shape is different: the Art was one own-turn Action with three Modes; the two new pieces have one use each, cost nothing and mostly answer a trigger. What grew most is **the once-a-fight pile: from 0 or 1 Encounter use a PC to 2 or 3**, in a fight of about 3 rounds. And five of the eight new 0R Reactions answer the same moment ("a Strike hits me"), where the rule "once per triggering Action" lets only one be used.

## How it was counted

- **A decision** is a named thing the player chooses to use: an Action or a Reaction. A card with two Versions counts once. A "you can" hidden in a passive counts (Steady Draw's Special, Dirty Fighting).
- **Always-on** is what needs no choice: a passive, or a line added to the Basic Attack.
- **Not counted in a class's number, the same for everyone:** the Basic Attack and the 29 other Basic Actions (below), Rally Points, Escalation, the Bloodied and Strained lines on cards.
- **Weapon Techniques are not level 1 at creation** [rules]: a Technique needs Mastery 10; the Archer and the Scoundrel start at 5 with one weapon, everyone else at 0, and a won fight gives 1. They arrive during Stage 0, one for each weapon used.
- **Skill Talents:** the four written (Hidden Ways, Look at Me, Strong Back, Sworn Before the Gods) do nothing in a fight. Combat Talents start at level 2. Both count 0.

## Takeaways

### 1. The inventory

**Shared by every PC: 30 Basic Actions** [rules]. None is a Reaction and none is an Encounter use. At-will: Advance, Assess, Basic Attack, Break Free, Crawl, Evade, Fists, Interact, Lean, Point Out, Regrip, Release (0 AP), Reload, Relocate, Seek, Shake Off, Stand, Tend, Tumble. Turn: Hide, Raise Shield (needs a shield). Round: Aid, Charge, Demoralize, Feint, Haul, Shove, Sneak, Steel Yourself, Trip. Assess is new since the Arts cut (2026-12-04).

**Paladin**

| Name | Source | Kind | Frequency | Cost | Decision? |
|---|---|---|---|---|---|
| Judge | Feature | Action, and a Reaction | At-will | 0 AP at the fight's start; 1 AP; 0R when the Judged creature goes Down | Decision (three ways to use it) |
| Smite | Feature | Action | Encounter | 2 or 3 AP | Decision |
| Sworn Blade | Feature | A line on the Basic Attack (Strained: Slide 1) | - | - | Always-on (a "can" when the line applies) |
| Drawing Light | Feature | Action (Power Basic attack) | At-will | 1 AP | Decision |
| Binding Light **or** Lay On Hands | Hallmark Action | Action | Round | 2 or 3 AP; 1 or 2 AP | Decision |
| Shield of Faith **or** Rebuke | Hallmark Reaction | Reaction | Turn | 1R | Decision |

Class: **5 decisions, 1 always-on.**

**Archer**

| Name | Source | Kind | Frequency | Cost | Decision? |
|---|---|---|---|---|---|
| Shifting Aim | Feature | Passive (1 Field Boon after leaving your square) | - | - | Always-on (it shapes where you stand) |
| Darting Blade | Feature | Action | Round | 2 AP | Decision |
| Steady Draw | Feature | A line on the Basic Attack, **and a Special: once an encounter, 1 AP for 2dE on a Tier 2 or 3** | Encounter (the Special) | 1 AP | The line is always-on; the Special is a decision |
| Harrying Shot | Feature | Action (Power Basic attack) | At-will | 1 AP | Decision |
| Quick Shots **or** Strafe | Hallmark Action | Action | Round | 2 or 3 AP; 2 AP | Decision |
| Slip Away **or** Snap Shot | Hallmark Reaction | Reaction | Turn; Round | 1R | Decision |

Class: **5 decisions, 2 always-on.** The class needs two weapons (a bow and a Light weapon), so two Techniques come later.

**Scoundrel**

| Name | Source | Kind | Frequency | Cost | Decision? |
|---|---|---|---|---|---|
| Dirty Fighting | Feature | Passive with a "you can", once a round, after the roll | Round | - | A decision in name; almost always yes |
| Gang Up | Feature | Passive | - | - | Always-on |
| Low Blow | Feature | A line on the Basic Attack (Bloodied / Strained: a second Dirty Fighting) | - | - | Always-on |
| Needling Word | Feature | Action (Power Basic attack) | At-will | 1 AP | Decision |
| Get Under Its Skin **or** Cheap Distraction | Hallmark Action | Action | Round | 2 or 3 AP | Decision |
| Take the Opening **or** Heckle | Hallmark Reaction | Reaction | Round | 1R; 2R | Decision |

Class: **4 decisions, 2 always-on.**

**Sorcerer (Fire Bloodline)**

| Name | Source | Kind | Frequency | Cost | Decision? |
|---|---|---|---|---|---|
| Fireblood | Feature | Passive, with stacks to track (up to 3) | - | - | Always-on, tracked |
| Stoke | Feature | Action | Turn | 1 AP | Decision |
| Unburnt | Feature | Passive | - | - | Always-on |
| Heartfire **or** Blood Bloom | Hallmark Action (a spell) | Action | Round | 2 AP | Decision |
| Four spells (the list has three: Fire Bolt, At-will, 1 AP; Burning Ground, Round, 2 or 3 AP; Cinder Stride, Round, 2 AP) | Spells | Actions | as written | as written | Decisions |

Class: **6 decisions as the chapter is written** (5 possible today, since only three spells exist), **2 always-on.** No class Reaction. Surge is tracked but has nothing to pay for at rank 1 (Overcast needs a rank above the spell's).

**Folk: one of three** [rules]

| Folk | Feature | Kind | Frequency | Cost | Decision? |
|---|---|---|---|---|---|
| Human | Quick Study | Action | Encounter | 0 AP | Decision, own turn |
| Human | Push Through | Reaction (a short Daunted, Dazed 1, Exhausted 1 or Slowed 1 would land) | Encounter | 0R | Decision, on a trigger |
| Human | Never the Same Way Twice | Action | Encounter | 0 AP | Decision, own turn |
| Dwarf | Stone Blood | Reaction (a [Melee, Strike] Action damages you: Guard 6) | Encounter | 0R | Decision, on a trigger |
| Dwarf | Rooted Line | Reaction (you or an ally in Reach would be moved by force) | Encounter | 0R | Decision, on a trigger |
| Dwarf | Stone-Sense | Passive | - | - | Always-on |
| Elf | Light Step | Action | Encounter | 0 AP | Decision, own turn |
| Elf | Sharp Eyes | Action | Encounter | 1 AP | Decision, own turn |
| Elf | Unbound Mind | Reaction (a Save against a [Magical] Action) | Encounter | 0R | Decision, on a trigger |

Eight of the nine add a decision; **Stone-Sense is the only folk feature with nothing to remember**, and only a Dwarf can take it.

**Armor: any PC can wear any** [rules]

| Armor | Passive (always-on) | Reaction (Encounter, 0R) | Its moment |
|---|---|---|---|
| Gambeson | Resistance Blunt 2 | Drop & Absorb: fall Prone, take half | Interrupt: a [Strike] would deal Vigor damage to you |
| Buff Coat | Resistance Slash 1; 1 Boon on Break Free and Tumble | Slip Aside: Evade 1 | A [Strike] against you gets a Tier 1 or 2 |
| Brigandine | Resistance Pierce 2 | Catch the Blade: the attacker is Pressed 1 | A [Melee, Strike] Action damages you |
| Gothic Harness | Steadiness +1; Resistance Slash 1 (Bulky, Noisy, Heavy) | Steel Rebound: the attacker is Pushed 1 and Winded 1 | A [Melee, Strike] Action damages you |

Every suit adds one decision and one always-on line (Medium and Heavy also a Surge cost). Going without armor adds neither; each class starts with a suit.

**Weapons** [rules]: a Technique at Mastery 10 (Round, 1 AP; the Round Shield's Shield Wall is a Round 1R Reaction and needs the shield raised). A shield adds Raise Shield (a Basic Action). Small choices ride on some weapons: Slash or Pierce on each Strike, in hand or thrown, the Reload Shot (a placeholder).

### 2. The counts

Decisions and always-on, class + folk + armor, without the shared Basic Actions [count]:

| Class | Class alone | At creation, in any armor (the folk gives 0 or 1) | With one Technique | With two Techniques | Always-on |
|---|---|---|---|---|---|
| Paladin | 5 | **6 to 7** | 7 to 8 | 8 to 9 | 2 to 3 |
| Archer | 5 | **6 to 7** | 7 to 8 | 8 to 9 | 3 to 4 |
| Scoundrel | 4 | **5 to 6** | 6 to 7 | 7 to 8 | 3 to 4 |
| Sorcerer | 6 (5 today) | **7 to 8** (6 to 7 today) | 8 to 9 | - | 3 to 4 |

The lowest possible number is the class alone (no armor, and a Dwarf with Stone-Sense): 5, 5, 4 and 6. Only a Dwarf reaches the low end of a row.

**The pregenerated PCs** [count]:

| PC | Decisions | Always-on | Encounter uses | Reactions held |
|---|---|---|---|---|
| **Aveline** (Human Paladin, Longsword, Gothic Harness) | **7:** Judge, Smite, Drawing Light, Binding Light, Shield of Faith, Push Through, Steel Rebound | 2: Sworn Blade, the Harness | 3 | 4: Shield of Faith, Judge's 0R, Push Through, Steel Rebound |
| **Durgan** (Dwarf Paladin, Arming Sword, Gothic Harness) | **7:** Judge, Smite, Drawing Light, Lay On Hands, Rebuke, Stone Blood, Steel Rebound | 2 | 3 | 4: Rebuke, Judge's 0R, Stone Blood, Steel Rebound |
| **Sylwen** (Elf Archer, Recurve Bow and Dirk, Buff Coat) | **7:** Darting Blade, Harrying Shot, Quick Shots, Slip Away, Steady Draw's Special, Light Step, Slip Aside | 3: Shifting Aim, Steady Draw's line, the Buff Coat | 3 | 2: Slip Away, Slip Aside |
| **Kaela** (Human Sorcerer, Dirk, Gambeson) | **6:** Stoke, Blood Bloom, Fire Bolt, Cinder Stride, Never the Same Way Twice, Drop & Absorb (she holds two spells, not the chapter's four) | 3: Fireblood, Unburnt, the Gambeson | 2 | 1: Drop & Absorb |
| **Tobin** (Human Scoundrel, Dirk, Brigandine; both builds) | **6:** Needling Word, a Hallmark Action, a Hallmark Reaction, Dirty Fighting, Quick Study, Catch the Blade | 3: Gang Up, Low Blow, the Brigandine | 2 | 2: Heckle or Take the Opening, Catch the Blade |

For scale: a Standard NPC in the Bestiary (the Orc Warrior) has 5 cards in all: two Basic attacks, one Action, one Reaction, one Feature.

### 3. Compared with the Arts cut

| | Named things | Of them, Encounter uses | Source |
|---|---|---|---|
| Aveline, 2026-11-25, before the cut | **9** ("technically, 9 abilities, 3 of them an Art's Modes"): the six class cards and the Art's three Modes, as Claude reconstructs it | 1 (Smite) | `rules-backlog.md`, batch 5 |
| Aveline, after the cut | 6 (5 decisions and Sworn Blade); the core rework's "at level 1 a PC has 5 to 6 class options" | 1 | `core-rework.md`, Root 5 |
| Aveline, today | **9** (7 decisions, 2 always-on) | **3** | this audit |

- **The number is back where it was** [count]. Counting decisions only, it went 6 (five cards and the Art as one button, or 8 with its Modes) to 5 to 7.
- **The shape is not the same** [judgment]. The Art was one Round Action of 1 AP with three Modes, used on your own turn, in competition with the Basic Attack for an AP. The new pieces have one use each and cost no AP, and 8 of the 13 (the armors' four and four of the folk's) answer a trigger.
- **The Arts' record was about unprompted options:** "Arts used 3 times in 20 PC turns ... the unprompted options still vanish" (`core-rework.md`, H3). Lucas's idea for their return, "a single, simple, niche action instead of 3", describes a folk feature closely. And an Art is still due at level 3 (through skills and folk), on top of this.
- **Encounter uses a PC, before and now** [count]: Paladin 1 to 3, Archer 1 to 3, Scoundrel 0 to 2, Sorcerer 0 to 2. Level 2's Encounter Pick makes it 4 for a Paladin or an Archer. The normal fight is about 3 rounds (`HANDOFF.md`), so a level 2 Paladin has more once-a-fight things than turns.

### 4. Reactions: what competes with what

**The Reaction AP no longer exists** [rules; since 2026-11-27, v0.0.535]: a Reaction is paid from the 4 AP regained at the end of your turn, so a 1R on an enemy's turn is 1 AP less on your next one. "No rule limits how many Reactions you use"; but **"you can react only once to the same Action."** So:

- **AP competition is small.** Each martial class holds one paid Reaction (its Hallmark, 1R; Heckle 2R); the Sorcerer none. Shield Wall (1R) joins with a Round Shield's Technique. The 0R Reactions compete for no AP.
- **The real competition is the moment** [rules + judgment]. Of the eight 0R Reactions of folk and armor, **five answer "a Strike hits me"**: Stone Blood, Catch the Blade and Steel Rebound word for word ("A [Melee, Strike] Action damages you"), Drop & Absorb just before the damage, Slip Aside on a Tier 1 or 2. Only one can answer a given Strike.

| Class | Reactions it can hold | Where the moments overlap |
|---|---|---|
| Paladin | Shield of Faith or Rebuke (1R, Turn); Judge's 0R; a folk 0R; an armor 0R | **A Dwarf with Stone Blood in any armor: every time.** In the starting Gothic Harness the two triggers are the same sentence, so each damaging melee Strike offers both and takes one. Shield of Faith (an ally is hit) and the armor's (you are hit) meet only on a Strike with several targets. Rebuke (an enemy within 2 moves) and the armor's meet on a Charge (one Action that moves and strikes). Push Through meets the armor's whenever the condition rides on a damaging Strike. |
| Archer | Slip Away (1R, Turn) or Snap Shot (1R, Round); a folk 0R; an armor 0R | In the starting Buff Coat, a foe that walks up and hits offers Snap Shot (as it arrives), Slip Aside (on its Strike) and Slip Away (as its turn ends): **three Reactions on one enemy turn, each an Evade 1.** They overlap in effect more than in timing; only a Charge makes Snap Shot and Slip Aside one Action. |
| Scoundrel | Take the Opening (1R, Round) or Heckle (2R, Round); a folk 0R; an armor 0R | Heckle interrupts a foe's Round or Encounter Action; if that Action then damages the Scoundrel in melee, Catch the Blade can't answer it. Get Under Its Skin sends the foe's Actions at the Scoundrel, so this is common for that build. Take the Opening happens on allies' turns and overlaps with nothing. |
| Sorcerer | A folk 0R; an armor 0R | Only folk against armor, as above. |

- **Triggers that depend on the enemy's kit** [judgment]: Push Through, Rooted Line and Unbound Mind fire only against creatures that cause those conditions, move by force or cast. In a fight with none, the feature is a button that never lights. (The four creatures written so far have one forced move and no source of the others; that is today's list, not the game's.)

### 5. Likely to be forgotten, and what could be folded

**Encounter uses most at risk** [judgment], the Arts lesson applied (an option nothing prompts, used once at most a fight, so never learned by repetition):

1. **Own-turn, 0 AP, no trigger:** Quick Study, Never the Same Way Twice, Light Step (and Sharp Eyes, 1 AP). The closest to an Art: optional, niche, nothing on the table calls for them. Costing nothing removes the AP reason to skip them, not the memory one.
2. **Steady Draw's Special:** an Encounter decision written inside a passive line of another card.
3. **A rare trigger:** Push Through, Rooted Line, Unbound Mind. When the moment comes once in several fights, the player has to recall a card not read since.
4. **A common trigger:** Stone Blood, Steel Rebound, Catch the Blade, Slip Aside, Drop & Absorb. Least at risk; the first melee hit calls for them.
5. **Judge's 0R re-Judge** (not an Encounter use, but a trigger outside your turn).

**In Foundry** the prompts ask for most of them (rated Gold: every armor Reaction, Stone Blood, Rooted Line, Unbound Mind, Judge's 0R). Push Through has no prompt (Bronze); the own-turn ones are buttons on the sheet. So in Foundry the cost moves from forgetting to interruptions: Durgan gets two offers on every damaging melee hit until both are spent. At a table with the book alone, nothing prompts.

**Where the decision is thin** [judgment]:

- **Stone Blood, Catch the Blade, Steel Rebound:** the card is used after the damage, so waiting gains no information; "the first time each encounter" is nearly what a player does anyway. Which attacker to mark is the only choice.
- **Rooted Line, Unbound Mind:** when the trigger comes, the answer is almost always yes.
- **Drop & Absorb** is the one armor Reaction with a real choice (the damage is known, and it costs being Prone). **Slip Aside** has a small one (where to step, and whether to keep it). **Push Through** has one (which condition), but only when its trigger exists.
- **Dirty Fighting's** "you can" is a decision in wording only.

**Options, listed without a recommendation:**

- (a) Leave it; rely on Foundry's prompts and see what playtests show (no log has tested these yet).
- (b) Make the thin ones automatic: "the first time each encounter a [Melee, Strike] Action damages you, ..." (Stone Blood, Catch the Blade, Steel Rebound). The button goes; the armor keeps its identity. Cost: the choice of attacker.
- (c) Give every folk a passive option, as Stone-Sense is for the Dwarf (`cards/folk-analyses.md`: "suits a Dwarf's player who wants nothing to remember"). Today the Human and the Elf have none.
- (d) One slot for both: a PC uses its folk Reaction or its armor Reaction in a fight, not both; or armor gives the passive only and the Reaction comes later (a level, Mastery).
- (e) Fold into a button that exists: Slip Aside into the Archer's own Evade Reactions (they overlap in effect); Light Step as a line on Advance; Quick Study as a line on Assess (it is Assess for no AP with a rider); Steel Rebound or Catch the Blade as a line on Raise Shield or on the class's Reaction.
- (f) Remove the same-moment overlap instead of the count: give the five "a Strike hits me" Reactions different moments.
- (g) Keep the count and move it: the folk feature at level 1, the armor's Reaction with the level 2 or 3 gains.

## How it applies to 2d12

- Lucas's feeling matches the count: +2 named things a PC since the cut (one always-on line more with armor), which puts the Paladin's pregens exactly where Aveline was when the Arts left.
- It is not the Arts again in one respect: nothing new has Modes, and nothing new costs AP. It is the Arts again in another: 3 or 4 of the 9 folk features are own-turn, optional and unprompted.
- The clearest single finding is structural, not a count: **the folk and armor Reactions crowd one moment.** A Dwarf with Stone Blood in the Paladin's starting armor holds two Reactions with the same trigger sentence.
- The question for the whole game is the budget, not these cards: H3 asked for "an option budget per level" and it is still marked Later. Level 2 (an Encounter Pick, a Talent), level 3 (an Art) and Mastery 10 (a Technique a weapon) all add to a level 1 that already stands at 6 to 8.
- Not measured: whether players use or forget these. The next playtest can count uses of the folk feature and the armor Reaction per PC per fight, as the Arts were counted (3 in 20).

## Sources

- `book/rules-src/02-turns.md` (Action Points, Reactions: "There is no other point to pay with"; "Once per triggering Action"; Frequencies).
- `book/rules-src/05-characters.md` (the level list, Talents, Swapping), `06-basic-actions.md`, `10-magic.md`, `11-folk.md`, `12-paladin.md`, `13-archer.md`, `15-gear.md` (The Armors, Mastery, the Techniques), `16-scoundrel.md`, `17-sorcerer.md`.
- `book/cards/stage0/paladin.json`, `archer.json`, `scoundrel.json`, `sorcerer.json`, `spells.json`, `folk.json`, `gear.json` (their `foundry.automation` notes too), `skill-talents.json`, `bestiary.json`; `book/cards/basic-actions.json`.
- `foundry/twod12/tools/content.mjs` (the pregenerated PCs, v0.0.721: Aveline, Durgan, Sylwen, Kaela, Tobin).
- `book/rules-backlog.md`: "THE CORE REWORK, BATCH 5, FIRST STEP: NO ARTS, NO ESCALATION PASSIVES" and Lucas's answer under it ("Aveline has, technically, 9 abilities"); "No Reaction Point" (2026-11-27); "ARTS WILL LIKELY RETURN, SMALLER" (2026-12-01).
- `book/core-rework.md`: H3, Root 5 ("Arts used 3 times in 20 PC turns"; "at level 1 a PC has 5 to 6 class options").
- `book/research/action-economy.md`, section 1 (what left on 2026-11-25).
- `book/cards/armor-redesign.md` ("zero extra AP bloat on your turn"), `book/cards/folk-analyses.md` (Stone-Sense, the only always-on feature of the nine).
- `HANDOFF.md` (the normal fight is about 3 rounds; combat Talents start at level 2).
