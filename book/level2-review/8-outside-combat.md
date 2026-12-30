# Review 8: Outside combat

Ch 10 = `book/rules-src/10-magic.md`; Ch 12 = `book/rules-src/23-exploration.md`; cards = `book/cards/stage0/ooc-spells.json`.

**The measure (Lucas, 2026-12-03):** rules outside a fight are tools and stay loose on purpose. So loose words there are not faults here. Reported: what enters a fight, what skips a kind of challenge, contradictions, and where Chapter 12 is more procedure than that decision allows.

## 1. Verdict

- **Keep:** Tide's Breath, Lodestone Anchor, Briar-Weave, Waymark, Phantom Prop, Mind-Slate, Ember Hearth, Light-Stone, Searing-Etch, Resin & Slick, the Lost tag.
- **Fix (small):** Camp Alarm, Shadow-Curtain, Makeshift Gear's cost, how these spells are learned, what they do in a fight, Small Magic, Keep Low, Keep Watch.
- **Ask Lucas:** Site Turns and the Site Clock, Prepare, Thistledown.

## 2. Findings, worst first

**1. Breaks play: Prepare gives free combat AP** (Ch 12:44, "immediately use one **1 AP** Action you know **without spending AP**").
- Its own research calls this PF2e's "worst mistake" and says "no free Raise Shield" (`research/exploration-mode.md`:26, 96). The model it recommended had five Postures, without Prepare.
- It goes against the reason for decision 87 (no prebuffing).
- Price: 5.8 DE (`items-economy.md`:3), a quarter of a first turn, every fight, for each PC with a legal Action.
- It is uneven: shield users get Raise Shield, a Witch gets Lay a Hex, many PCs have nothing.
- One PC on Keep Watch covers everyone, so the others default to Prepare.
- Fix: cut the row, the section, its examples and the glossary word (Q2).

**2. Wrong: Chapter 12 is a procedure; Chapter 11 says there is none.** Ch 11:6: "**Outside a fight, the rules are tools, not a procedure.**" Ch 12 counts 10-minute Site Turns, torch boxes, a 6 or 3 countdown, extra ticks and four Alert steps. See Q1. Two effects Lucas may not have seen:
- With no noise at all, the site is Wary on Turn 6, Alert on 9 and in Lockdown on 12. Sneaking well changes nothing.
- It contradicts itself: "the party... stops for one full task" (line 63), but "one PC can cast while another searches" (line 67).

**3. Unclear, and it enters a fight: lasting spells.** "The GM may allow a physical or navigational effect already in place to remain... and the GM has the final say" (Ch 10:166). Does Light-Stone light the map? Does a slick patch or a pinned door count? Fix, replacing that paragraph:
> "When an encounter starts, a lasting Out-of-Combat Spell keeps its light, the breathing it gives and the objects it made or moved. It gives no Boon, Bane, Guard, Cover, Wall or terrain, and it stops no creature's movement."

Light, breath and scenery then carry in; numbers don't, as `items-economy.md` Part 2, item 14 asks. **Shadow-Curtain** needs a light level for the same reason: add "Inside is Dim light."

**4. Unclear, and it enters a fight: how it begins.**
- **Keep Low** (Ch 12:29): "you start the encounter Hidden". Write "Hidden **from Hide**", so [[Hiding]] says when it ends.
- **Keep Watch** (Ch 12:12): threats "do not get the drop on the party". The book has no Surprise rule, so this has no effect in a fight. Add a `[!tbd]` box: "Surprise isn't written yet."

**5. Wrong: Camp Alarm's success is worse than its failure.** On Tier 1 it rings, "waking anyone asleep nearby". On Tier 2 or 3 it "alerts only you silently", and a sleeping creature senses nothing (Ch 4, Sleep). Fix:
> Check: "...On a Tier 2 or 3, you choose: the ward rings aloud, or it alerts only you, silently, and wakes you."
> +1 Surge: "A silent alert also reaches your allies in the warded area and wakes them."

**6. Wrong: Makeshift Gear can't be cast at Momentum 0.** The Surge pool equals Momentum (Ch 10:158): 0 after a Rest and before the first win. The spell costs 1 Surge and is Conjuration's only one. Decision 125 wanted "a caster still has magic after a Rest". Fix: "10 minutes · 0 Surge"; keep the +1 line.
- Above 0, Surge has meaning but no tension: it can't be saved for a fight and refills at the next win.
- "Drops to match Momentum" can be read as a refill. Write: "If Momentum falls below the Surge you hold, you lose the difference."

**7. Wrong: the level 2 pick is often no pick.** Each Path and School has one spell, so a Single Gate Kineticist chooses from 1, a Dual Gate or a Sorcerer from 2, a Witch from 3. Fix: write a second spell for each Path (the research lists candidates).

**8. Unclear: how they are learned** (a character-building rule, so it should be exact). "Each time you gain a rank, choose a spell whose ranks you meet" (Ch 10:47): can it be one of these? Decision 146 left it open. Fix, added there:
> "That spell can't be an Out-of-Combat Spell. A feature gives you those, and they don't count toward this number."

**9. Wrong: contradictions with other chapters.**
- **Routine:** Ch 11 needs "nothing threatens you and no time is pressing". Ch 12:65 offers it in "a hostile or time-pressured site". Cut "or take a Routine Check".
- **Lead Check:** in Ch 11 the highest total rolls, and allies add no Bane. Ch 12:28 adds one for a loud ally. Cut that sentence.
- **Noisy:** Cover / Guide prevents a Bane from "noisy gear", which could cancel armor's printed drawback (Chapter 15). Cut "noisy gear".
- **Steel Yourself** takes seconds (Ch 2, 4); Ch 12 charges 10 minutes to spend Rally Points.
- **Small Magic** "never... replaces a Check" (Ch 10:170), but Astral senses "whether an object in hand is magical" (Arcana) and Nature can "calm a nervous pet" (Insight). Cut both.
- **Rests:** four cards say they don't make a Rest safe; Camp Alarm doesn't. Say it once in Ch 10.
- **A Core chapter names a class** (Ch 10:154, "a Kineticist's open Gates"), against `.claude/rules/book.md`.

**10. Polish.**
- "Turn" is a Frequency; Ch 12 uses it for 10 minutes.
- The postures figure gives the torch Bright 2; Chapter 3's has 4.
- No glossary entry for Out-of-Combat Spell or Small Magic.
- Stale: `rules-src/README.md` (Chapters 1 to 11); `decided.md` (instant battle spells work outside [87]). `rules-backlog.md` logs neither the 14 spells nor Chapter 12.

## Which spells skip a whole kind of challenge

A 0-Surge spell has no limit but its casting time and one lasting spell at a time.
- **Falling: yes.** Four Thistledowns (40 minutes) take the party down any drop.
- **Hauling: yes.** Thistledown makes a 1-square object light, hour after hour, for nothing.
- **Light: yes,** by Light-Stone, but decision 128 allows "light, freely".
- **Locks, food, scouting, disguise, trade: no.**

## The site walk (four PCs, 10 Site Turns, two loud acts)

The clock gives Wary on Turn 5, Alert on 7, Lockdown on 10. Most stops come from the procedure itself: one task or several (Turn 2), whether a fight is a loud act (4), whether a tick past 0 carries over (7), whether the site calms down once they leave (10). Without the counting, the GM answers all of these from the scene.

## The expedition loop (a candidate)

It shares the four state names. It collides on Alert: there it runs 0 to 6, raised by events and lowered by prisoners or leaving; here only the clock moves it.

## Good, should stay

Chapter 12 is the right number, with no open boxes. Obvious dangers need no roll; Stealth is rolled only when something could notice. The spells do a physical thing and leave the obstacle standing.

## 3. Questions for Lucas

1. **Do you want Site Turns and the Site Clock?**
   - You, 2026-12-03, rejecting a travel rule: "Non combat mechanics are never going to be super tight and thats alright, it allows liberty, creativity" (`skills-design.md`:186).
   - The branch, 2026-12-29: "Asked by Lucas: Deep research pass on Exploration Mode... to design a tight, 1-page Exploration Mode for 2d12" (`research/exploration-mode.md`:3). That is the AI's summary, not your words. The note also says "Nothing here is decided", and I found no dated decision of yours choosing its Model C, which the commit applied.
   - *Recommend: keep the five Postures as ideas for the table; take Site Turns, the torch count, the Clock and the Alert table out of the book, and keep them with the expedition loop's ideas.*
2. **Did you ask for Prepare?** I found no record of it. *Recommend: cut it.*
3. **May Thistledown carry loot freely?** *Recommend: "haul or lower", not "carry".*

## 4. Unsure

Decision 71 refilled Surge after a normal or harder encounter; the book now refills on any Momentum gain. I don't know if Lucas chose that.

## 5. Not checked

The built HTML, the rendered figures, Foundry play. I found none of these spells in `foundry/`. I ran no build or tests.
