# Exploration Mode and Dungeon Turns: PF2e, OSR, Tactical, and Narrative Systems

**Date:** 2026-12-29. **Asked by Lucas:** Deep research pass on Exploration Mode (Pathfinder 2e's Exploration Activities, why it is praised and its real flaws, plus OSR, tactical, and narrative alternatives) to design a tight, 1-page Exploration Mode for 2d12 before expanding Skill Talents.

**What was read, and how far to trust it.**
- `[read]` Primary rules text opened directly: **Pathfinder 2e Remaster** (*Player Core* pp. 438-439 *Exploration Activities*, *GM Core* pp. 39-42 *Running Exploration*, *Player Core 2* *Incredible Scout*, Archives of Nethys), **Old-School Essentials** (*Dungeon Adventuring*, Necrotic Gnome SRD), **Worlds Without Number** (*2.13.0 Dungeon Exploration*, WWN SRD), **Blades in the Dark** (*Progress Clocks*, BitD SRD), **Daggerheart SRD 2.0** (*Core GM Mechanics: Countdowns & Fear*), **D&D 5e SRD** (*Adventuring: Travel Pace, Marching Order, Stealth*, AideDD).
- `[checked]` Design essays and reviews read on their pages: **Necropraxis** (*Overloading the encounter die*, 2014), **Dawnfist Games** (*Why I don't like the Hazard System for dungeon exploration*), **Chris McDowall / Bastionland** (*Difficulty in Bastionland*, 2020), **Fool's Pyrite** (*First Impressions: ICON*, 2024), **The Angry GM** (*There's No Such Thing as a Skill Challenge*, 2022), **Rolling Alone** (*Ironsworn: Delve* review, 2025).
- `[lead]` Search extracts and community discussions (Reddit refuses automated readers): **Pathfinder 2e** (`r/Pathfinder2e`), **Draw Steel** (*Steel Compendium* Chapter 7 Exploration Perks), **Dragonbane** (`r/DragonbaneRPG` on 15-min Stretches, Stretch Rests, torch rolls), **Ironsworn: Delve** preview spreads & **Heart: The City Beneath** (`r/rpg`, *NoDiceUnrolled* / *RPG Writeups* extracts).
- `[lead]` Additional community discussions: **Shadowdark** (`r/shadowdark`, `r/osr`), **Torchbearer** (`r/rpg`, `r/Torchbearer`), **Cairn 2e / Knave 2e / Mausritter** (`r/osr`, `r/cairnrpg`, `r/rpg`), **ICON** (`r/RPGdesign`, `r/rpg`), **Daggerheart** (`r/daggerheart`), **Into the Odd / Bastionland** (`r/osr`, `r/RPGdesign`), **D&D 4e / 5e 2024** (`r/dndnext`, `r/onednd`).
- `[memory]` **13th Age** (montages and scene framing), **Torchbearer** exact Grind cadence (every 4 turns).

**Already in 2d12 (built on, not repeated):**
- `book/rules-src/18-skills.md`: 12 skills, Routine (`11 + total >= DC`, costs only time), Lead Check, Trying Again, Skill Talents (never removes a roll or its cost, never adds a number, never forbids), plus two principles: *"Outside a fight, the rules are tools, not a procedure"* (L6) and *"Initiative adds no skill"* (L46).
- `book/rules-src/10-magic.md`: Out-of-Combat Spells default to **10 minutes** (L154), One Lasting Spell (L164), OOC Surge equals Momentum (0 to 4), Small Magic is flavor only, and OOC spells never grant combat bonuses, Cover, Walls, or encounter terrain effects (L166).
- `book/rules-src/03-movement.md`: Light (Bright, Dim, Darkness Emanations) and Senses (Sight, Hearing: 10 sq normal voice and 20 sq shout in a quiet place, Dark Sight, Tremorsense, Heatsight, Hide/Seek).
- `book/research/journeys.md`: Overland travel is separate from site exploration (counted in days and Sleeps; avoid roles + event tables; *"the trigger is the rule's most important line"*).
- `book/research/surprise-and-ambush.md` and `book/ideas/expedition-loop.md`: Zipper Initiative, no pre-combat Ready or door-stacking, Site Alert (0 to 6: Calm, Wary, Alert, Lockdown), and Preparation (+1 Escalation) versus Surprise.

**Other games' rules and opinions, never 2d12's. Nothing here is decided.**

---

## Takeaways

1. **PF2e's best idea is the "default posture."** Declaring one focus per PC kills 5-foot trap-poking spam, stops every player from claiming they do everything at once, and lets the GM roll secret checks only when something is present `[read, lead]`.
2. **PF2e's worst mistake is letting exploration postures give combat numbers.** `Defend` (+2 AC before Turn 1), `Repeat a Spell` (*Shield* / *Guidance* / *Courageous Anthem*), and `Scout` (+1 Initiative) turn exploration into a mandatory pre-buffing tax and spawn constant arguments over Stances, summons, and villain monologues `[read, lead]`.
3. **Half-speed marching math is dead weight.** Most tables ignore feet-per-minute tracking in normal dungeons, and when time does matter (as in *Kingmaker*), halving speed actively punishes players for using exploration activities `[lead]`.
4. **Speed-tax feats feel like permission slips.** Feats like `Swift Sneak`, `Expeditious Search`, and `Incredible Scout` tax players just to undo artificial exploration limits or bump a +1 to +2 `[read, lead]`.
5. **10-minute Dungeon Turns only work when turned on explicitly.** Worlds Without Number's key line is its on/off trigger: count 10-minute turns inside dangerous sites, and drop them on safe streets or open roads `[read]`.
6. **Random wandering-monster tables are a weak pressure engine for modern tactical games.** Overloaded Encounter / Hazard dice repeat the same result too often over 10 to 20 turns `[checked]`. Visible clocks (Blades Progress Clocks, Dawnfist's 6-die hour pool, or 2d12's Site Alert) create tension without pointless filler fights `[read, checked]`.
7. **2d12 already runs on 10-minute blocks.** OOC Spells take 10 minutes (`10-magic.md:154`), and Routine checks cost only time (`18-skills.md:71`). Giving hostile sites a 10-minute Turn clock turns both rules into real choices without adding a new subsystem.

---

## 1. Pathfinder 2e Exploration Mode

### 1.1 Core Exploration Activities `[read]`

In PF2e (*Player Core* pp. 438-439; *GM Core* pp. 39-42), outside Encounter Mode (6-second rounds) and Downtime (days), each PC picks one continuous Exploration Activity while moving, or pauses for a discrete Skill Exploration Activity (`Track`, `Treat Wounds`, `Repair`, `Identify Magic`, `Cover Tracks`, `Sense Direction`, `Squeeze`):

| Activity | Pace | Effect and Transition to Encounter Mode |
|---|---|---|
| **Avoid Notice** | Half speed | Stealth check vs. enemies' Perception DCs; when combat starts, roll Stealth for Initiative and potentially start Undetected or Unnoticed. |
| **Defend** | Half speed | Move with shield raised; when combat starts, gain Raise a Shield (+2 AC) before your first turn. |
| **Detect Magic** | Half speed (150 ft/min to detect before entering) | Repeatedly cast *detect magic*; alerts PC to magic auras, but cannot spot proficiency-gated hazards or illusions of equal or higher rank. |
| **Follow the Expert** | Match expert | Follow an ally who is at least Expert in a recurring skill or tactic; add level as proficiency even if untrained, plus a circumstance bonus (+2/+3/+4). |
| **Hustle** | Double speed | Lasts `Con mod x 10` minutes (minimum 10 minutes; group uses lowest Con modifier). |
| **Investigate** | Half speed | Secret Recall Knowledge checks to discover clues from surroundings as you travel. |
| **Repeat a Spell** | Half speed | Repeatedly cast or sustain a 2-action-or-less cantrip (*Shield*, *Guidance*, *Courageous Anthem*) so it is active when combat begins. |
| **Scout** | Half speed | Watch ahead and behind; every ally gains a +1 circumstance bonus to Initiative at the start of the next encounter. |
| **Search** | Half speed (150 ft/min to avoid walking into traps) | GM rolls secret Perception checks to Seek hidden doors, items, and proficiency-gated hazards. |
| **Track** *(Skill Activity)* | Half speed | Survival check to find and follow creatures' tracks. |

### 1.2 What Players and GMs Praise `[read]` `[lead]`

- **Kills trap-poking spam:** One PC declares `Search` and the GM rolls secretly only when a trap or secret door is actually there, ending *"I check the floor, I check the door, I check the chest"* every 30 feet (`r/Pathfinder2e` `[lead]`).
- **Clear simultaneous roles:** Stops a single PC from sneaking, raising a shield, searching for traps, and casting cantrips all at once, and tells the GM what each player wants to engage with (*GM Core* p. 39 `[read]`).
- **Clean Stealth-to-Initiative timing:** `Avoid Notice` sets when Stealth replaces Perception for Initiative without players pre-rolling Stealth every corridor and asking how long the roll lasts (`r/Pathfinder2e` `[lead]`).
- **`Follow the Expert` fixes group stealth:** Lets a heavy-armor fighter follow a sneaky rogue without ruining every ambush or climb (*GM Core* p. 41 `[read]`).
- **Low-friction with a VTT Party Sheet:** Setting a default activity per PC lets players switch silently during crawls without interrupting roleplay (`r/Pathfinder2e` `[lead]`).

### 1.3 Documented Flaws and Community Complaints `[read]` `[lead]`

- **Half-speed marching-order friction:** Nearly every activity cuts speed in half, and `Search` and `Detect Magic` add a second cap (`150 ft/min` vs. `300 ft/min`). Players repeatedly ask why half speed matters when dungeons rarely track minutes; in *Kingmaker* hexploration, it actively discourages using exploration activities at all (`r/Pathfinder2e` `[lead]`).
- **Pre-buffing and combat-tax trap (`Defend` and `Repeat a Spell`):** Starting combat with +2 AC or an active cantrip makes combat-buff postures the default optimal choice. It also fuels endless table debates over why shield users get free Turn 1 AC while Monks and Magi cannot start in Stances or *Arcane Cascade*, whether Necromancers can pre-summon thralls, and whether PCs can `Defend` during a villain monologue (`r/Pathfinder2e` `[lead]`).
- **Skill-feat permission slips and speed taxes:** High-level feats exist mainly to remove exploration limits or bump small bonuses: `Swift Sneak` (Level 7, full speed while sneaking), `Expeditious Search` (Level 7, double search speed), `Incredible Scout` (Level 11, +2 Init instead of +1), `Legendary Sneak` (Level 15, two activities at once) (`[read]`, `[lead]`).
- **`Detect Magic` radar spam and disappointment:** Players default to it as passive radar, only to learn it misses proficiency-gated magic traps and equal-or-higher-rank illusions (*GM Core* p. 41 `[read]`). One player reported running it for three months before realizing it never did anything (`r/Pathfinder2e` `[lead]`).
- **`Investigate` adjudication gap:** Without prepped environmental clues in every room, `Investigate` feels weaker than `Defend` or `Scout`, pushing many GMs to house-rule a free combat Recall Knowledge check at Initiative (`r/Pathfinder2e` `[lead]`).
- **Unclear mode seam and forgotten postures:** Tables forget to re-declare activities after combat or argue about the exact moment Exploration ends and Encounter starts, because combat buffs hang on that boundary (`r/Pathfinder2e` `[lead]`).

---

## 2. OSR, Tactical, and Narrative Alternatives

| System | Core Unit and Procedure | Pressure Engine | Strengths | Flaws and Fit Warnings |
|---|---|---|---|---|
| **Old-School Essentials (B/X)** `[read]` | **10-minute Dungeon Turns:** wandering check, party actions (move 120', search 10x10, listen, pick lock), resolve, update time. | 1-in-6 wandering monster every 2 turns; rest 1 turn every 5 turns (-1 atk/dmg); torch 6 turns (1 hr), lantern 24 turns (4 hrs). | Clear, honest price for every action: searching a room costs 10 minutes of light and danger. | Mandatory rest every 6th turn is widely ignored `[lead]`; random fights are poor pacing in tactical games (`journeys.md` Takeaway 5). |
| **Worlds Without Number** `[read]` | **10-minute Turn = 1 Scene**, used **only in dangerous sites** (never safe streets). One action per PC per turn (move room-to-room, search, pick lock, fight, loot). | 1-in-6 encounter check by alertness: every 1 turn (alerted organized), 2 (unalert organized), 3 (unorganized), 4 (sparse), 6 (abandoned), none (hidden). | Explicit on/off trigger; room-to-room pacing drops feet/min math; alertness scales pressure. | Still relies on GM-prepped wandering tables and reaction rolls. |
| **Shadowdark** `[lead]` | **Always-on Crawling Rounds** (clockwise table order so every PC acts) plus a **real-time 1-hour torch timer**. | Real-time clock burns torches; 1-in-6 encounter check every 1 to 3 rounds by danger level (3-in-6 if fast-forwarding 10 min). | Strong table urgency; keeps quiet players engaged; cuts planning paralysis. | Real-time timers clash with tactical discussion and heavy roleplay (`r/shadowdark` `[lead]`). |
| **Torchbearer** `[lead]` `[memory]` | **The Grind:** every roll is 1 turn; every **4 turns** the party automatically takes a condition (Hungry and Thirsty, then Exhausted). Torches last 2 turns. | Relentless turn-based attrition; light and inventory slots drive every choice. | Unmatched survival-horror dungeon pressure. | Widely felt as punishing outside survival-first campaigns (*"felt like punishment for my players"* `[lead]`). |
| **Cairn 2e / Knave 2e / Necropraxis OED** `[read]` `[checked]` `[lead]` | **10-min or abstract turns** + **1d6 Hazard / Overloaded Encounter Die:** 1 Encounter, 2 Clue, 3 Locality, 4 Fatigue, 5-6 Light/Resources. (Knave 2e adds 3 speeds: Crawl, Walk, Run.) | Single d6 rolled each turn or room entry; no null rolls. | Low bookkeeping; keeps dungeons active. | **Dawnfist `[checked]`:** 1-in-6 repeats too often in 10-20 turns (torches dying Turn 1). **Fix:** visible 6-die hour pool (1 d6 per turn; roll at 1 hr). |
| **Blades in the Dark** `[read]` | **Progress Clocks** (4, 6, or 8 segments) framed around **obstacles, not methods** (*"Interior Patrols"*, not *"Sneak Past Guards"*). | Danger and Alert clocks tick from time or partial-success consequences; visible tension without random tables. | Zero wasted rolls; players read rising site danger directly. | Abstract: does not track light or 10-minute spell durations by itself. |
| **Draw Steel** `[read]` `[lead]` | No dungeon-turn procedure; uses **Montage Tests** for high-stakes sequences and **Exploration Perks** (`Team Leader`, `Put Your Back Into It!`, `Danger Sense`, `Wood Wise`). | Perks grant teamwork and scene-level leverage (share exploration skills on a group test; upgrade an ally's Tier 1 to Tier 2 once per montage). | Zero permission-slip feats; non-combat perks feel heroic and team-focused. | Leaves room-by-room dungeon crawling freeform. |
| **13th Age** `[memory]` | Scene-level framing and narrative **Montages**; no granular dungeon turns. | Narrative pacing; zero mechanical turn tracking. | Fast and flexible. | No built-in time hook for 10-minute spells, light, or site pressure. |

---

## 3. How It Applies to 2d12

2d12 already has five seams that line up with a light Exploration Mode:

1. **10-Minute OOC Spells (`10-magic.md:154`):** Out-of-Combat Spells default to 10 minutes. A 10-minute Exploration Turn puts casting an OOC spell, searching a room, picking a lock, and taking a Breather on the same unit.
2. **Routine's Time Cost (`18-skills.md:69-74`):** Routine (`11 + total >= DC`) succeeds automatically when nothing threatens you and no time is pressing, costing only time. In a hostile site, **1 Turn (10 minutes)** gives that cost real weight: take a safe Routine Turn and tick the clock, or roll fast under pressure.
3. **Site Alert Replaces Random-Encounter Tables (`expedition-loop.md`):** Instead of rolling wandering monsters every 2 turns, lingering in a hostile site ticks **Site Alert (0 to 6)** or triggers a site-sheet consequence (patrols moving, rituals advancing, doors barred).
4. **Light and Senses (`03-movement.md:175-234`):** On a 10-minute Turn, a torch burns **6 Turns (1 hour)** and a lantern **24 Turns (4 hours)** with simple tick marks instead of usage-die rolls.
5. **Hard Combat Wall (`18-skills.md:46`, `10-magic.md:166`, `surprise-and-ambush.md`):** Exploration Postures never grant combat numbers (no free Raise Shield, no +1 Initiative, no pre-cast combat spells, no free Stances). `Initiative adds no skill` stays untouched. Postures instead pay off in **information, safety, stealth/Hidden starts, Surprise prevention, and the Preparation bonus (+1 Escalation)**.

### 3.1 Five Clean Non-Combat Postures (Avoiding PF2e's Flaws)

Drop `Defend`, `Repeat a Spell`, `Detect Magic`, `Hustle`, and all half-speed feet-per-minute rules. Use 5 Postures with clear fictional jobs, zero combat-math bleed, and clean hooks for non-permission-slip **Skill Talents**:

| Posture | Fictional Job | Non-Combat Effect | Skill Talent Hooks *(Never Permission Slips)* |
|---|---|---|---|
| **Keep Watch** | Eyes and ears on the dark ahead and behind. | Primary **Perception (Instinct)** against ambushes and patrols; prevents the party from being Surprised by approaching threats. | *First Sight / Danger Sense:* learn one tactical fact about a spotted threat (exits, numbers, or leader) before Initiative, or gain **Preparation (+1 Escalation)** on a Tier 2+ watch check. |
| **Search** | Methodical check for traps, secret doors, and stashes. | **Perception (Mind)** to spot concealed hazards, compartments, and clues before the party triggers or passes them. | *Trap-Reader / Keen Eye:* on a Tier 2+ Search, also learn the bypass or mechanism without spending an extra Turn; or take a Routine Search even in a Wary site. |
| **Creep** | Move quietly, stay in cover, keep noise down. | **Stealth (Instinct)** to stay unseen and unheard; qualifies the PC (or party via Lead Check) to start **Hidden**, ambush, or slip past patrols without raising Alert. | *Shadow Guide / Ghost-Step:* let a noisy ally follow without Banes (2d12's clean *Follow the Expert*), or leave no tracks or signs that raise Alert later. |
| **Study** | Read runes, tracks, masonry, scents, or magical residue. | **Arcana, Religion, Survival, Medicine, or Knowledge** to notice magic auras, monster spoor, structural flaws, or site lore as you move (merges PF2e's weak *Detect Magic* and vague *Investigate*). | *Spoor-Reader / Arcane Eye:* once per site, a Tier 2+ Study check grants **Preparation (+1 Escalation)** against the next creature of that kind, or reveals a hidden route or weakness. |
| **Cover / Guide** | Carry the light, brace the rope, watch a teammate's back, guide the less skilled. | Explicitly backs another PC's Posture or Lead Check: holds the light so the scout stays dark, guides a weak-skill ally, or watches the rear. | *Strong Back* (already in `18-skills.md`), *Team Leader* (Draw Steel style: share a skill or Routine, or take an ally's exploration cost or Bane onto yourself). |

*(Optional party-level pace choice: **Press On / Hurry** moves through known or safe areas twice as fast at the cost of no Watch, Search, or Creep benefits, echoing Knave 2e's Crawl vs. Walk/Run trade-off.)*

---

## 4. Three Concrete Design Models for 2d12

### Model A: Full 10-Minute Site Turns + 5 Postures (OSE / WWN + Cleaned PF2e)
- **Structure:** Whenever exploring a site, play runs in **10-minute Turns**. Each PC holds a default Posture (changeable anytime). Each Turn, the party moves to a new room or area, or takes one 10-minute task (thorough Search, Routine check, lockpicking, OOC spell, Breather). Every 2 to 3 Turns (or on a loud/failed check), the GM ticks Alert or checks a patrol. Torches last 6 Turns; lanterns 24 Turns.
- **Pros:** Unifies 10-minute OOC spells, Routine, Light, and Alert into one tight loop; every Turn carries a clear decision; easy to track on a VTT.
- **Cons:** Feels heavy if applied outside dungeons (towns, safe roads, social scenes); adds turn-counting overhead in low-stakes exploration.

### Model B: Lightweight Scene Postures Only, No Turn Clock (Cleaned PF2e + Blades / Draw Steel)
- **Structure:** No 10-minute turns and no torch/time clock. In any risky place, each PC declares one of the 5 Postures. Scenes resolve fiction-first with `18-skills.md` Checks, Routine, and Lead Checks. Alert ticks only from discrete events (fights, escapes, failed stealth, Sleeps) as in `expedition-loop.md`.
- **Pros:** Matches `18-skills.md:6` (*"tools, not a procedure"*) strictly; zero timekeeping overhead; fits on half a page.
- **Cons:** Leaves 10-minute OOC Spells (`10-magic.md:154`) and Routine's time cost (`18-skills.md:71`) without mechanical teeth; spending 10 minutes to cast or Routine-search every room becomes free in practice.

### Model C: Hybrid: Always-On Postures + Optional 10-Minute Turns in Hostile Sites (WWN Trigger + Cleaned PF2e + Alert)
- **Structure:** Two small layers on **1 single page**:
  1. **Exploration Postures (always on in risky places):** Each PC names one of the 5 Postures (`Keep Watch`, `Search`, `Creep`, `Study`, `Cover/Guide`) and changes it anytime in fiction. Zero half-speed math, zero combat buffs.
  2. **10-Minute Site Turns (explicit on/off trigger, WWN style):** Turned on *only* inside a **hostile or time-pressured site** (dungeon, enemy fort, crypt, heist). Moving room-to-room, thorough Searching, Routine tasks, lockpicking, a 10-min OOC spell, or a Breather each cost **1 Turn (10 min)**. Torches last 6 Turns; lanterns 24 Turns. Every **6 Turns (1 hr)**, or every **2 to 3 Turns** in a Wary/Alert site, tick **+1 Alert** or trigger a site event. Outside hostile sites, turn the clock off (`journeys.md` covers multi-day travel).
- **Pros:** Honors both `18-skills.md:6` (tools, not a procedure) and `journeys.md` Takeaway 7 (explicit trigger); gives 10-minute OOC spells, Routine, Light, and Alert real stakes in dungeons without slowing down towns or wilderness; removes every PF2e flaw; gives future Skill Talents concrete hooks across all 5 Postures and Turn economy.
- **Cons:** Needs one crisp sentence telling the GM when to turn the 10-minute Turn clock on and off so tables do not count turns in safe places.

### Recommendation

**Model C (Hybrid: 5 Non-Combat Postures + Triggered 10-Minute Site Turns).** It fits on 1 page in Part V beside `18-skills.md`, stays cleanly separate from Journeys (days/Sleeps), closes the Expedition Loop (`Site Turns` -> `Alert` -> `Preparation / Surprise` -> `Encounter` -> `Parting Beat`), and gives Skill Talents a rich non-combat hook space without permission slips or combat-math bleed.

---

## 5. Second Pass: Additional Exploration Systems (2026-12-29)

A second pass checked six more systems often cited for exploration design to test whether any mechanic improves Model C or suggests a fourth model.

| System | Core Exploration Mechanism | What Works | Documented Flaws and Limits |
|---|---|---|---|
| **Dragonbane** `[lead]` | **3-tier clock:** Round (10 sec), **Stretch (15 min: room, search, or Stretch Rest)**, Shift (6 hrs). Torches/lanterns last up to a Shift, rolling 1d6 (torch) or 1d8 (lantern) each Stretch (burns out on 1). | Clean 3-unit clock; tying Stretch Rests (1/Shift) to the 15-min block gives resting immediate time and encounter risk. | Dungeon turn cadence is vague (GMs house-rule 1 or 3 rooms/Stretch); random 1-in-6 torch burnout confuses players. |
| **Ironsworn: Delve & Heart** `[checked]` `[lead]` | **No room map.** *Delve* uses a 10-box Progress Track ending in `Locate Your Objective`. *Heart* gives each Delve a **Resistance pool** worn down by rolls (d4-d8) while failures deal Stress/Fallout. | Zero prep, fast pacing, great for surreal/shifting sites and solo play; cuts corridor slog. | **Breaks grid-tactical play:** tactical fights need spatial maps (doors, flanks, line of sight, Alert neighbors). Keep only as an optional Challenge. |
| **ICON (Massif Press)** `[checked]` `[lead]` | **Hard Narrative vs. Tactical Wall:** **Bonds** (Blades-style d6 narrative classes, clocks, expeditions) and **Jobs** (grid-tactical d20 combat classes) have zero mechanical crossover. | Honest separation (*Fool's Pyrite* `[checked]`); kills combat vs. non-combat build tax and prevents any pre-buff bleed. | Feels like *"two different games stapled together"* (`r/RPGdesign` `[lead]`); engine whiplash between d6 clocks and d20 grid combat. |
| **Daggerheart** `[read]` `[lead]` | **Countdowns & Fear (SRD 2.0):** Standard Countdowns tick -1 per Action Roll; **Dynamic** (Progress/Consequence) tick 0-3 by outcome; **Loop / Linked** variants. GM spends Fear for moves and Environment features. | Turns exploration into a visible "ticking bomb" without minute-tracking; Looping and Linked clocks are very flexible. | Two complaints (`r/daggerheart` `[lead]`): Fear severity is hard to calibrate (50/50 Fear rolls feel punishing); negative countdowns feel gamey if ungrounded. |
| **Into the Odd / Bastionland** `[checked]` `[lead]` | **Information-First OSR (ICI: Information, Choice, Impact):** No Perception rolls. *"The more dangerous something is, the more obvious it is"* (`bastionland.com` `[checked]`). Traps and clues are always telegraphed. | Eliminates gotcha-traps (*"fail roll, take 15 damage"*) and makes exploration about real player choices. | Assumes minimal character sheets; in a skill game like 2d12, `Search` still needs a rewarding job without locking fairness behind a roll. |
| **D&D 4e & 5e (2024)** `[read]` `[checked]` `[lead]` | **4e:** Skill Challenges (X successes before 3 failures). **5e (2014/2024):** Travel Pace (Fast/Normal/Slow), Marching Order, **Passive Perception** (`10 + mod`, +/-5 Adv/Disadv). | 4e gave everyone a turn in non-combat scenes (refined by Draw Steel). 5e Travel Pace and Marching Order are intuitive. | **4e:** Abstract button-pushing puzzles (*Angry GM* `[checked]`). **5e:** Passive Perception sits in limbo (`r/dndnext` `[lead]`): auto-solves ambushes or clashes with active rolls. |

### What This Adds or Sharpens for 2d12

**Verdict: No 4th model is needed. Model C remains the strongest fit for 2d12.** Abstract Delve tracks (Ironsworn/Heart) erase grid-tactical maps, ICON's two-engine wall adds unnecessary whiplash, and Daggerheart's roll-driven Fear economy fights 2d12's deterministic 10-minute OOC spells and Routine. However, the second pass adds **three sharp upgrades to Model C**:

1. **Bastionland's Information-First Rule for `Search` (GM Guidance):** Never hide lethal gotcha-traps behind a single failed Perception check. Always telegraph obvious dangers and clues in the fiction. In 2d12, the **`Search` Posture** (and **Routine** Perception) uncovers *concealed* mechanisms, secret doors, hidden stashes, and safe bypasses without stopping, rather than taxing players just to avoid unfair damage.
2. **Daggerheart's Looping Countdown for Site Pressure (replacing random tables):** Inside a hostile site, track Model C's 10-minute Turns on a visible **Looping Countdown** (e.g., **Loop 6** = 1 hour in a Calm site, or **Loop 3** = 30 min in a Wary/Alert site). Each Turn ticks it down by 1, and **Tier 1 failures or loud actions tick an extra 1** (borrowing Daggerheart's Dynamic Consequence tick with zero Fear metacurrency). At 0, raise **Site Alert +1** (or fire a site-sheet event) and reset the loop.
3. **Why 10-Minute Turns Beat Dragonbane's 15-Minute Stretches and 5e's Passive Perception:**
   - 10-minute Turns already match `10-magic.md:154` (10-min OOC spells) and divide cleanly into 1 hour (6 Turns = 1 torch, avoiding Dragonbane's disliked random 1-in-6 torch burnout). Like Dragonbane's Stretch Rest, a 2d12 **Breather** fits cleanly into 1 Turn (10 min).
   - 2d12's **Routine** (`11 + total >= DC`, only when unthreatened and unhurried, costing 1 Turn, never Tier 3) avoids 5e Passive Perception's auto-win limbo: high Perception never passively solves ambushes or pressured checks.
   - Keep abstract **Delve / Montage Challenges** (Ironsworn, Heart, Draw Steel) as a separate **Challenges** tool for unmapped labyrinths or treks (`journeys.md` Shape 3), not as the default dungeon procedure.

---

## Sources

- Pathfinder 2e Remaster, *Exploration Activities* (*Player Core* pp. 438-439): https://2e.aonprd.com/Rules.aspx?ID=2442 `[read]`
- Pathfinder 2e Remaster, *Running Exploration* (*GM Core* pp. 39-42): https://2e.aonprd.com/Rules.aspx?ID=2594 `[read]`
- Pathfinder 2e, *Incredible Scout* (*Player Core 2* p. 231): https://2e.aonprd.com/Feats.aspx?ID=6487 `[read]`
- Pathfinder 2e, *Expeditious Search* and *Swift Sneak*: https://2e.aonprd.com/Feats.aspx?ID=777 , https://2e.aonprd.com/Feats.aspx?ID=850 `[lead]`
- Old-School Essentials, *Dungeon Adventuring*: https://www.oldschoolessentials.necroticgnome.com/rules/doku.php?id=adventuring:dungeon_adventuring `[read]`
- Worlds Without Number SRD, *2.13.0 Dungeon Exploration*: https://wwn.quadrifons.com/2.0%20The%20Rules%20of%20the%20Game/2.13.0%20Dungeon%20Exploration.html `[read]`
- Blades in the Dark SRD, *Progress Clocks*: https://bladesinthedark.com/progress-clocks `[read]`
- Daggerheart SRD 2.0, *Core GM Mechanics (Countdowns and Fear)*: https://daggerheartsrd.com/rules/core-gm-mechanics/ `[read]`
- D&D 5e SRD, *Adventuring (Travel Pace, Marching Order, Stealth)*: https://www.aidedd.org/en/rules/adventuring/ `[read]`
- Necropraxis, *Overloading the encounter die* (2014): https://necropraxis.com/2014/02/03/overloading-the-encounter-die/ `[checked]`
- Dawnfist Games, *Why I don't like the Hazard System for dungeon exploration*: https://www.dawnfist.com/blog/gm-advice/why-i-dont-like-the-hazard-die-system-for-dungeon-exploration/ `[checked]`
- Chris McDowall (Bastionland), *Difficulty in Bastionland* (2020): https://www.bastionland.com/2020/03/difficulty-in-bastionland.html `[checked]`
- Fool's Pyrite, *First Impressions: ICON* (2024): https://fools-pyrite.com/posts/icon-first-impressions `[checked]`
- The Angry GM, *There's No Such Thing as a Skill Challenge* (2022): https://theangrygm.com/no-skill-challenges/ `[checked]`
- Rolling Alone, *Delve Review: Ironsworn: Delve* (2025): https://rollingalone.substack.com/p/delve-review-how-one-expansion-turns `[checked]`
- Draw Steel, *Chapter 7: Perks (Exploration Perks)*: https://steelcompendium.io/compendium/main/Rules/Chapters/Perks/ `[lead]`
- Reddit `r/Pathfinder2e` threads (half-speed, `Detect Magic`, `Defend`, stances, monologues): https://www.reddit.com/r/Pathfinder2e/comments/1lsysak/why_do_so_many_exploration_activities_halve_your/ , https://www.reddit.com/r/Pathfinder2e/comments/1gfgt36/the_defend_exploration_activity_should_be_erratad/ , https://www.reddit.com/r/Pathfinder2e/comments/1im3c8m/should_players_be_able_to_defend_while_a_threat/ `[lead]`
- Reddit `r/Pathfinder2e` threads (`Investigate` and exploration praise): https://www.reddit.com/r/Pathfinder2e/comments/zvtxz8/what_is_investigate_exploration_activity_actual/ , https://www.reddit.com/r/Pathfinder2e/comments/1qbyqpq/how_have_you_handled_the_investigate_exploration/ , https://www.reddit.com/r/Pathfinder2e/comments/12m6e1l/help_me_better_understand_how_to_run_exploration/ , https://www.reddit.com/r/Pathfinder2e/comments/tvij7t/exploration_activities_how_do_you_use_them_in_play/ `[lead]`
- Reddit OSR threads (Shadowdark, Knave 2e / Cairn 2e hazard die, Torchbearer Grind, Into the Odd traps): https://www.reddit.com/r/shadowdark/comments/1odwek7/crawling_rounds_encounters_and_real_time/ , https://www.reddit.com/r/osr/comments/1dkkko8/hazard_die_and_other_controversial_rules_knave_2e/ , https://www.reddit.com/r/rpg/comments/1qqqpjj/exploration_turnscrawling_turns_done_right/ , https://www.reddit.com/r/Torchbearer/comments/1lcw5kl/how_does_torchbearer_compare_to_other/ , https://www.reddit.com/r/osr/comments/1cj5czq/you_dont_see_the_trap_it_does_15_damage_go_on/ `[lead]`
- Reddit second-pass threads (Dragonbane, Daggerheart, ICON, Heart, 5e Passive Perception): https://www.reddit.com/r/DragonbaneRPG/comments/1vtdnhy/are_there_rules_for_walking_through_dungeons/ , https://www.reddit.com/r/DragonbaneRPG/comments/1v0pdd1/random_events_in_scenarios/ , https://www.reddit.com/r/daggerheart/comments/1rh37ft/hope_and_fear_system_feedback/ , https://www.reddit.com/r/RPGdesign/comments/1bxpomb/what_do_you_think_of_games_that_fully_silo_apart/ , https://www.reddit.com/r/dndnext/comments/1ok7ot5/i_dont_like_passive_perception/ `[lead]`
