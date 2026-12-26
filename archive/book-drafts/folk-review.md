# Folk chapter: writing and readability review

**2026-12-04, for Lucas** ("review it for writing and readability, using ttrpgs rulebooks in mind"). Reviewed: `book/rules-src/11-folk.md` (92 lines) and its built page `book/folk.html`, against the record (`book/folk-design.md`), the book's conventions (`rules-src/README.md`, `cards/card-structure.md`) and Chapters 2, 3, 5, 8 and 11. **Nothing in the chapter was edited.** Decisions F1 to F6 and the features' rules are kept; where a fix has to pick one reading of a rule, it is marked **for Lucas** and listed again at the end.

## Verdict

**The rules are good and the chapter is short, which is right; the page is not yet a rulebook page.** Three things hold it back:

1. **The features don't render.** Each feature is written as four lines with no blank line between them, so the builder joins them: in `folk.html` a feature's name, cost, Flavor, Interrupt and effect are one run-on paragraph. Every published book this was measured against sets an option apart as its own block (13th Age 2e gives each kin power its own heading; D&D 2024 and Pathfinder 2e a named entry with labeled lines).
2. **Four of the nine features can't be run from their text alone.** Push Through does nothing against Slowed by the letter of Chapters 2 and 8, and is unclear against Dazed; Sharp Eyes reads as costing 2 AP and never says how long it lasts; Rooted Line doesn't say who keeps the Steadiness; Light Step uses a phrase the rules don't define beside one they do.
3. **The intro talks like the design record** ("fixed line", "nets +2", "does a different job", "none is a bare number"), and a first-time reader gets no picture of any folk: each section opens on a list of numbers.

What already works and should stay: the opening sentence (body and blood, with culture sent to skills) is the best line in the chapter; the six numbers are in the same order for each folk; every Flavor is short and in "you"; the cross-references are right and the build reports `unresolved refs: 0`.

**Counts:** 9 must-fix, 9 should-fix, 12 nits, 9 items for Lucas. A full rewrite with every must- and should-fix applied is at the end; it was built in a scratch copy of the book (`unresolved refs: 0`, the same 33 open items) and renders as intended.

**Against published chapters, in one table:**

| What a reader expects | Published | This chapter |
|---|---|---|
| A picture of the people before the numbers | D&D 2024, Pathfinder 2e, Draw Steel, Daggerheart: a paragraph or more. 13th Age 2e: an italic line, then prose ("Dwarves are short, sturdy people...") | none (S6) |
| The numbers as one fixed block, same order every time | Pathfinder 2e's sidebar (Hit Points, Size, Speed, boosts, then the flaw); D&D 2024's "Traits" lines | yes; small inconsistencies (N1 to N4) |
| The choice announced, then each option as its own block | 13th Age 2e: "Choose one of the following kin powers: ...", then one heading a power | announced; the options run together (M1, S1, S2) |
| An option's parts in a fixed order | Pathfinder 2e's feat block (name, cost, traits, Trigger, effect); 2d12's own card Structure | cost and Frequency reversed, the effect unlabeled (S1) |
| Open design notes out of the reader's way | usually a sidebar at the end | the two open boxes sit in the intro and after the wrong feature (S5) |

---

## Must-fix (ambiguity, a wrong reference, a contradiction, a broken page)

### M1. Every feature is one run-on paragraph in the built page (lines 29-31, 33-36, 38-40, 56-59, 61-64, 66-68, 81-83, 85-87, 89-92)

**Problem.** The source writes a feature as consecutive lines. Markdown joins consecutive lines into one paragraph, and the builder has no line-break extension, so `folk.html` shows: "**Push Through** · 0R · Encounter *You've been tired... too.* **Interrupt:** you would gain Daunted, Slowed, Dazed or Exhausted. You ignore that condition..." as a single block. The name is not a heading either, so a feature has no anchor (`[[Stone Blood]]` can't link to it), is not in the Contents, and the builder colors the Attribute word inside a name ("Unbound **Mind**" comes out in Mind's color).

**Proposed rewrite.** Each feature a `###` heading, then one line with the Frequency, the cost and the Flavor, then its labeled lines as a list. This is the shape Chapter 11 already uses for Skill Talents, and the card Structure's order:

```
### Stone Blood

**Encounter · 0R** · *You bleed slower than they expect.*

- **Target:** You
- **Trigger:** You become [[Bloodied]].
- **Effect:** You gain [[Guard]] 6.
```

### M2. Push Through does nothing against Slowed, and is unclear against Dazed (lines 35-36)

**Problem.** The record's decision is "back to the cure", priced with "Dazed or Slowed 25" (the AP is saved). The text doesn't deliver it:

- **Slowed.** Chapter 8: Slowed takes its AP "the next time you regain AP". Chapter 2: you regain AP "at the end of your turn, after everything else that happens then". So ignoring it "until the end of your next turn" stops just before the regain, and the Slowed takes its AP anyway. Against a Slowed gained on an enemy's turn, Push Through changes nothing but your maximum AP.
- **Dazed.** Dazed has no duration: it takes AP "right away", "then Dazed ends". "Ignoring a condition" says the creature "keeps it" and "it works again when the creature stops ignoring it". So either the AP are lost one turn later (a delay) or never (a cure): the text doesn't say. `cards/folk-analyses.md` named both holes; the chapter was written without closing them.

**Proposed rewrite** (it writes the cure, as decided and priced; **for Lucas to confirm, L1**):

> - **Effect:** You ignore that condition until the end of your next turn, through the AP you regain at its end (see [[Chapter 8: Conditions|Ignoring a condition]]).
> - **Special:** A condition that takes AP once and then ends (Dazed, or a Slowed with no duration) takes none from you and ends.

### M3. Push Through's duration is not one of Chapter 2's, and is ambiguous on your own turn (line 36)

**Problem.** Chapter 2, "Rounds": "A duration is one of these: EoT; a number of rounds; EoE; or a condition's own end." "Until the end of your next turn" is none of them. On another creature's turn it equals EoT. On your own turn (a Reaction, a zone or a trap can give you a condition then) it has two readings: the turn after this one, or this one. Chapter 2 itself uses the second reading under "Your Next Action" ("by the end of its next turn (given during that creature's own turn, by the end of that turn)").

**Proposed rewrite** (keeps the decided wording and fixes the reading):

> If you use this on your own turn, your next turn is the one after it.

**For Lucas (L2):** the book's own form would be "You ignore that condition (1 round)". Used as a Reaction it ends at the end of the triggering creature's next turn, which is exactly when a "(1 round)" condition from that creature ends: a whole cure with no special sentence. It is a little stronger than the decided text (it also covers the gap between the end of your turn and the end of theirs), so it is his call.

### M4. "You Assess (0 AP)" and "You Seek (1 AP)" are not the book's notation, and Sharp Eyes reads as 2 AP (lines 31, 87)

**Problem.** Chapter 2, "Linked Actions": an Action used inside another "is written with the AP of the Version you use, such as 'Basic Attack (1A)'" and "costs no AP". The chapter writes "(0 AP)" and "(1 AP)", which is how a cost is written. Sharp Eyes' header says 1 AP and its text says "You Seek (1 AP)": a reader can add them. Seek has two Versions (1 AP: 5 squares; 2 AP: 10 squares), so the notation also has to say which one; "(1A)" does. "Assess (0 AP)" names a Version Assess doesn't have (it is At-will, 1 AP).

**Proposed rewrite.** "You Assess one creature (1A)." and "You [[Seek]] (1A)." (The record gives "You Seek (1 AP)" as Lucas's wording: the meaning is kept, only the notation changes.)

### M5. Sharp Eyes never says how long the allies keep what they gain, and "it helps you perceive better" is loose (line 87)

**Problem.** Point Out, the Action this copies, has a duration in Chapter 3, "Hiding": "What Point Out gives an ally lasts until the target uses Hide again." Sharp Eyes has none: until the end of the turn, the round, the encounter? Also "For each creature it helps you perceive better": "it" is the Seek, and "helps" is not Seek's word (its Tiers say "You perceive the target 1 step better").

**Proposed rewrite** (**for Lucas, L5:** it takes Point Out's duration):

> - **Effect:** You [[Seek]] (1A). For each creature that Seek lets you perceive better, every ally within 10 squares who can see or hear you perceives that creature as well as you now do, never better than their own senses allow. As with [[Point Out]], this lasts until that creature uses [[Hide]] again.

### M6. Rooted Line doesn't say who keeps the Steadiness, or whether it counts against the push that set it off (lines 63-64)

**Problem.** "You and your allies within your Reach gain +2 Steadiness for 1 round": the allies beside you when you use it (they keep it if they step away, and an ally who arrives later gets nothing), or whoever is beside you at each moment of the round (an aura that follows you)? The pricing flagged this ("checked when you use it is the simpler rule"); the chapter doesn't answer. Second, a reader has to know Chapter 2's Interrupt rule to see that the +2 applies to the Forced Movement being answered. Third, Lucas asked for the word "increase" ("say 'increase steadiness by 1', so steady 2 dont suffer from it"); the chapter writes "gain +2".

**Proposed rewrite** (a Target line fixes who: the targets are chosen when it is used; **for Lucas, L4**):

> - **Target:** You and each ally within your Reach
> - **Interrupt:** A target would be moved by [[Forced Movement]].
> - **Effect:** Each target's [[Steadiness]] increases by 2 (1 round). It counts against the Forced Movement that set this off.

### M7. Light Step: "Difficult Terrain doesn't slow them" is not the defined phrase (line 83)

**Problem.** Chapter 3 defines one phrase for this: "A movement that **ignores Difficult Terrain** [...] counts each of those squares as a normal square. Nothing else about them changes: you still can't end your movement in an ally's space, and Hazardous Terrain still affects you." "Doesn't slow" is undefined: does a Bloodied enemy's space (passable "as Difficult Terrain") or Darkness count? With the defined phrase it does, and the sentence "Hazardous Terrain still harms you" is no longer needed (the definition says it, and "harms" is not the rule's word either).

**Proposed rewrite:**

> - **Effect:** Until the end of your turn, your Advances don't trigger Reactions and ignore [[Difficult Terrain]].

### M8. The four folk Reactions have no Target line, and Chapter 2 leaves open what can set them off (lines 33-36, 56-59, 61-64, 89-92)

**Problem.** Chapter 2, "A Reaction's Target": "Every Reaction has a Target line", and "You must also perceive the target and the triggering creature [...] Hidden is enough; Unsensed is not." Chapter 2, "Reactions": a Reaction answers "something another creature does", and only in an encounter. Read strictly:

- Stone Blood can't be used when an archer you don't perceive Bloodies you, or when a Lingering, a fall or Hazardous Terrain does.
- Unbound Mind can't be used against a spell from a caster who is Unsensed to you.
- Push Through can never answer an Exhausted gained outside an encounter (a forced march), which is where Exhausted mostly comes from.

Every other Reaction in the book acts on a creature; these four act on your own body, and the fiction ("body and blood") says they shouldn't care who you can see. The chapter should say which it is.

**Proposed rewrite.** A Target line on each ("**Target:** You"; Rooted Line: M6), and one sentence in the intro (**for Lucas, L3:** it sets Chapter 2's two limits aside for these Reactions; the opposite sentence is "Like every Reaction, it answers only a creature's Action, and you must perceive that creature"):

> A folk Reaction that targets you answers its moment whatever causes it: a creature you can't perceive, a hazard, a Lingering.

Push Through and Exhausted outside an encounter stays as it is (no Reaction is used there): the pricing already called Exhausted "the odd one of the four".

### M9. Quick Study: "On a Tier 2 or 3" of what, and the sentence ends on a clause that reads as a contradiction (line 31)

**Problem.** "On a Tier 2 or 3" doesn't say it is the Assess's. "...rolls against its lowest Defense (...), whichever Defense the Action names" puts the override last, where it reads as "the lowest one, or the one the Action names". An Action with several targets, and one that rolls against a set DC ("Vs. DC 13"), are not covered.

**Proposed rewrite:**

> - **Effect:** You Assess one creature (1A). If that Assess is a Tier 2 or 3, the next Action you use this turn that rolls against one of that creature's Defenses rolls against its lowest instead: its Armor Defense, its Ward Defense or one of its four [[Attribute DCs]], whatever Defense the Action names. Only the roll against that creature changes.

---

## Should-fix (readability, order, layout, consistency)

### S1. A feature's parts are not in the card Structure's order (every feature)

**Problem.** The Structure's bar is "Frequency · cost" ("Encounter · 2 AP"), and the class documents list options as "(Round, 2 AP)". The chapter writes "0 AP · Encounter". What a feature does has no label, where the Structure labels every line (Effect, Special, Passive). "passive" is lowercase where a card's bar says "Passive". The one trait sits on the name's line, after the Frequency.

**Proposed rewrite.** "**Encounter · 0R**", then the Flavor, then labeled lines; "**Passive**" on Stone-Sense with its text under "**Passive:**"; Sharp Eyes: "**Encounter · 1 AP** · [Subtle] · *Flavor*". When Foundry turns these into cards, nothing has to move.

### S2. "Human features (choose one):" is not how the book announces a choice (lines 27, 54, 79)

**Problem.** `rules-src/README.md`: "Every choice opens with '**Choose one.** *Quick build: X.*', then one line per option (name, frequency and cost, what it does), then the cards." A first-time reader wants the three options side by side in plain words before the exact text; the class documents do this, this chapter doesn't.

**Proposed rewrite** (the Dwarf's; the others are in the full rewrite. **For Lucas, L7:** the Quick build names are mine: Stone Blood and Light Step as the simplest to use, and Never the Same Way Twice for the Human because Quick Study can't be used until Assess is in the book):

> **Choose one feature.** *Quick build: Stone Blood.*
>
> - **Stone Blood** (Encounter, 0R): when you become Bloodied, you gain Guard.
> - **Rooted Line** (Encounter, 0R): when you or an ally within your Reach would be moved by force, all of you are harder to move for a round.
> - **Stone-Sense** (Passive): you feel the creatures that stand on the ground near you, even the ones you can't see.

### S3. The intro uses the design record's words (lines 6-9)

**Problem.** "Its fixed line" (a working name; a reader has never seen "line" mean this), "Every folk nets +2", "Each of the three does a different job [...] and none is a bare number" (F1's and F2's design limits: true, and no use to someone choosing a folk). The six numbers are bolded and only Health is linked: a new reader meets Reach, Steadiness and Size with no way to them, and isn't told that Speed is a base the class adds to (Chapter 5). The intro also never says when you choose a folk.

**Proposed rewrite:**

> You choose your folk when you build your character (see [[Building a Character]]). It gives you two things:
>
> - **Its numbers,** the same for every member of that folk: its Attribute changes, a bonus to your **Vigor** and to your **Resolve** (see [[Health Pool]]), a **Speed** (your class's Speed Modifier adds to it), a **[[Reach]]**, a **[[Steadiness]]** and a **[[Size]]**.
> - **One folk feature,** chosen from that folk's three. Every folk feature works in a fight. You can change yours on a [[Swapping on a Rest|Rest]], like your class's choices.
>
> No folk is stronger than another. Each adds +2 to your Attributes in all and +5 to your Health, and trades one thing for another: a Dwarf is slow but hard to move, an Elf fast but frail.

("Numbers" is Chapter 5's own word: "Levels give options; Stages change the numbers." "Traits" would collide with Chapter 7's.)

### S4. "Unless it says otherwise [...] once an encounter" is said, then printed on all eight features (line 11)

**Problem.** Every Action and Reaction in the chapter carries "Encounter", so the default has nothing to cover, and "unless it says otherwise" makes a reader look for the exception. It is F2's design rule, not a rule a player needs.

**Proposed rewrite.** Cut the sentence; put in its place the line that tells the reader how a feature is written:

> **Reading a folk feature.** A feature is written like an Action card (see [[Reading an Action]]): its Frequency and cost, its Flavor, then its labeled lines.

(If it is cut, the Glossary's "Folk feature" entry loses "its Action or Reaction is once an encounter unless it says otherwise".)

### S5. The two open boxes are in the wrong places, and the Assess box uses four undefined words (lines 13-14, 42-43)

**Problem.** The folk Art box is the fifth thing a reader meets, before any folk: an unwritten list interrupts the intro. The Assess box comes after Never the Same Way Twice, two features below the one it is about, so Quick Study is read as usable. The Assess box says "Hurts, Guard, Weak spot or Danger": four working names nobody has defined, and one of them is the game's defined word Guard (the builder colors it as the Guard rule).

**Proposed rewrite.** The Assess box right under Quick Study, in plain words; the Art box last, under its own heading:

> > [!tbd]
> > **Quick Study can't be used yet.** Assess is a new Basic Action (At-will, 1 AP: a skill Check to learn one thing about a creature, such as its Defenses or what it resists). It enters [[Chapter 6: Basic Actions|Chapter 6]] together with Foundry.

> ## Folk Arts
>
> > [!tbd]
> > **The folk Art lists are not written yet.** Each folk will have three or four Arts of its own, which you can pick at an Art level (3, 7, 11 and 15) in place of a skill's Art (see [[Skill Points]]). [[Sight Senses|Dim-light Sight]] is on the Dwarf's list and the Elf's: until then, no folk sees better in the dark than another. The lists wait for the first skill Art list.

(The last clause answers the question every reader coming from another game will ask about Dwarves and Elves; the record already expects it: "people will def feel weird about it".)

### S6. No folk is described (lines 16, 45, 70)

**Problem.** "## Dwarf" is followed by "Attributes: Body +1...". Every published chapter gives the reader a picture first, even a short one, and here it has a second job: it makes the numbers make sense (why Speed 4, why Steadiness 1). The chapter's own rule keeps it short: the body only, no culture.

**Proposed rewrite** (one italic line each, tied to that folk's numbers and features; **for Lucas, L7:** new text, and "old magic in the blood" rests on Unbound Mind's Flavor):

> *The most varied of the folk: no two are built alike, and they are hard to wear down and harder to predict.* (Human)
>
> *Broad, dense and close to the ground: slow to move, and slower to be moved.* (Dwarf)
>
> *Light, quick and keen-eyed, with old magic in the blood: the body gives before the mind does.* (Elf)

### S7. The Human's permanence sentence is awkward and far from what it governs (lines 18-19, 25)

**Problem.** "Both choices are made when you build the character; once you have taken your level 1, they can't be changed": "both" has to be worked out from the list above, and "once you have taken your level 1" is not how the book says it (Chapter 4: "the choice can't be changed later"). Line 19's "one threshold [...] the other (you choose)" makes the reader recall what the thresholds are.

**Proposed rewrite:**

> - **Attributes:** +1 to two different Attributes you choose
> - **Health:** +3 to your Vigor or your Resolve, +2 to the other
>
> You choose the two Attributes and the Health split when you build your character. They can't be changed later.

### S8. No example, in a chapter with two timing rules (Push Through, Rooted Line)

**Problem.** The book gives an example wherever a moment matters (Chapter 2 has one for nearly every Reaction rule). Here an Interrupt changes a number that the triggering Action then uses, and a condition is ignored across an AP regain; neither is shown.

**Proposed rewrite** (names by the README's list: Drak, Lana and Mark are among the least used):

> > [!example]
> > Drak, a Dwarf, stands beside Lana when an ogre's Shove would make her Pushed 3. Drak uses Rooted Line: for 1 round his Steadiness is 3 and Lana's is 2, and she is Pushed 1.

> > [!example]
> > A goblin's net would make Mark Slowed 1. He uses Push Through: at the end of his next turn he regains all 4 AP, and the Slowed ends.

### S9. Light Step says "Reactions", Never the Same Way Twice says "enemies' Reactions" (lines 40, 83)

**Problem.** Two features in one chapter, the same idea, two scopes. As written, Light Step also stops an ally's Reaction to your movement. If the difference is meant, fine; if not, one of the two is a slip. **For Lucas (L6);** the rewrite keeps both as decided.

---

## Nits

- **N1 (lines 47, 72).** "-1" is a hyphen; the book writes a minus sign ("Steadiness −1", Chapter 3). → "Appeal −1", "Body −1".
- **N2 (lines 18, 47, 72).** The Attributes lines end with a period; the other five lines of each list don't. → no period.
- **N3 (lines 47, 72).** The penalty is buried in the list. Pathfinder 2e lists boosts, then the flaw; the record writes it that way too. → "Body +1, Mind +1, Instinct +1, Appeal −1"; "Mind +1, Appeal +1, Instinct +1, Body −1".
- **N4 (lines 48, 73).** The Dwarf writes "Vigor +4, Resolve +1", the Elf "Resolve +4, Vigor +1". One order scans faster. → "Vigor +1, Resolve +4".
- **N5 (lines 35, 58, 63, 91).** After a label the cards start with a capital ("**Interrupt:** An enemy's..."). → "You would gain...", "You become...".
- **N6 (line 35).** "Daunted, Slowed, Dazed or Exhausted" is in no order. → alphabetical, as Chapter 8 lists them: "Daunted, Dazed, Exhausted or Slowed". If two would land at once, say "choose one" (in the rewrite).
- **N7 (line 4).** "Skill Talents" is the only one of the three not linked. → `[[Skill Talents]]`.
- **N8 (lines 39, 57).** Two Flavors end on "they expect" ("You never do it the way they expect." / "You bleed slower than they expect."). If one changes, Stone Blood's: *"The blow that should have dropped you only sets your feet."*
- **N9 (line 90).** Unbound Mind's is the only Flavor not in "you". → *"Your blood remembers older magic, and does not bow to it."*
- **N10 (line 68).** "it never ends a Hide": Chapter 3 writes "A sense never ends Hide". → "it never ends Hide".
- **N11 (line 91).** "(every spell is one)" restates Chapter 7 with no way to it. → "(every [[Spells|spell]] is one)".
- **N12 (the word "folk").** The chapter writes "folk" lowercase, singular and plural alike ("each folk", "every folk"); the Glossary's Reach entry writes "every Folk". Keep the chapter's way (like "class": lowercase, with Human, Dwarf and Elf capitalized) and fix the Glossary.

## Outside the chapter (not edited; follow-ups if the fixes are taken)

- **Glossary:** there is no entry for **Folk** itself (only "Folk feature"); "every new term gets a glossary entry". The Reach entry's capital (N12). The "Folk feature" entry, if S4 is taken.
- **Assess (`rules-backlog.md`):** its group named "Guard" (a creature's Armor and Ward Defense) collides with the Guard rule of Chapter 4; it needs another name before it reaches Chapter 6.
- **Chapter 2, "A Reaction's Target":** if L3 is taken, one clause there ("a Reaction that targets only you needs no triggering creature") would keep the general rule and this chapter in step.
- **A stat box like the classes':** "The Dwarf at a glance" in the class documents' `.statblock` would match the book, but its CSS is under `.classdoc` only (a builder change, not a chapter change). With three folk the lists are fine; when F5 adds more, a one-table comparison of all the folk at the top of the chapter is worth its duplication.

## For Lucas (each is a choice of reading; the rewrite below contains my pick, and none changes F1 to F6)

| # | Where | The question | In the rewrite |
|---|---|---|---|
| **L1** | Push Through (M2) | Against Dazed and a Slowed with no duration, the AP is never lost (the cure, as priced), not lost a turn later? | the cure, as a Special line |
| **L2** | Push Through (M3) | Keep "until the end of your next turn" with the own-turn sentence, or write "(1 round)", the book's form and a slightly fuller cure? | kept, with the sentence |
| **L3** | The four Reactions (M8) | Do they answer a hazard, a Lingering, a creature you don't perceive (against Chapter 2's general rule)? | yes, one sentence in the intro |
| **L4** | Rooted Line (M6) | The allies are fixed when it is used (not an aura that follows you)? | fixed, by a Target line |
| **L5** | Sharp Eyes (M5) | What the allies gain lasts as Point Out's does (until the creature uses Hide again)? | yes |
| **L6** | Light Step (S9) | "Reactions" (anyone's) while Never the Same Way Twice says "enemies' Reactions": meant? | both kept as decided |
| **L7** | S2, S6 | The three Quick builds and the three one-line descriptions are new text of mine. | included |
| **L8** | Quick Study (M9) | Is the player told which Defense was the lowest, and its number? (Runnable either way: the GM compares the total.) | not said |
| **L9** | Intro | The record still marks "changed on a Rest like a class's choices" as Claude's assumption, to revert. | kept |

---

## The chapter rewritten (every must- and should-fix applied, and nits N1 to N7 and N9 to N11)

Built in a scratch copy of the book: `unresolved refs: 0`, 33 open items (unchanged), every feature its own block with its own anchor and Contents entry. The rules are the record's; the sentences marked L1 to L7 above are the only places a reading was chosen.

````markdown
<!-- doc: folk -->
# Folk

Your **folk** is your character's body and blood: what they were born as, not what they learned. Upbringing, lore and culture belong to your [[The Skills|skills]], your [[Knowledge]] and your [[Skill Talents]].

You choose your folk when you build your character (see [[Building a Character]]). It gives you two things:

- **Its numbers,** the same for every member of that folk: its Attribute changes, a bonus to your **Vigor** and to your **Resolve** (see [[Health Pool]]), a **Speed** (your class's Speed Modifier adds to it), a **[[Reach]]**, a **[[Steadiness]]** and a **[[Size]]**.
- **One folk feature,** chosen from that folk's three. Every folk feature works in a fight. You can change yours on a [[Swapping on a Rest|Rest]], like your class's choices.

No folk is stronger than another. Each adds +2 to your Attributes in all and +5 to your Health, and trades one thing for another: a Dwarf is slow but hard to move, an Elf fast but frail.

**Reading a folk feature.** A feature is written like an Action card (see [[Reading an Action]]): its Frequency and cost, its Flavor, then its labeled lines. A folk Reaction that targets you answers its moment whatever causes it: a creature you can't perceive, a hazard, a Lingering.

## Human

*The most varied of the folk: no two are built alike, and they are hard to wear down and harder to predict.*

- **Attributes:** +1 to two different Attributes you choose
- **Health:** +3 to your Vigor or your Resolve, +2 to the other
- **Speed:** 5
- **Reach:** 1
- **Steadiness:** 0
- **Size:** Medium (3)

You choose the two Attributes and the Health split when you build your character. They can't be changed later.

**Choose one feature.** *Quick build: Never the Same Way Twice.*

- **Quick Study** (Encounter, 0 AP): you Assess a creature for no AP; on a Tier 2 or 3, your next roll against it uses its lowest Defense.
- **Push Through** (Encounter, 0R): you ignore being Daunted, Dazed, Exhausted or Slowed for a turn.
- **Never the Same Way Twice** (Encounter, 0 AP): your next Action triggers no enemy's Reaction.

### Quick Study

**Encounter · 0 AP** · *You've seen enough of their kind to know where it gives.*

- **Effect:** You Assess one creature (1A). If that Assess is a Tier 2 or 3, the next Action you use this turn that rolls against one of that creature's Defenses rolls against its lowest instead: its Armor Defense, its Ward Defense or one of its four [[Attribute DCs]], whatever Defense the Action names. Only the roll against that creature changes.

> [!tbd]
> **Quick Study can't be used yet.** Assess is a new Basic Action (At-will, 1 AP: a skill Check to learn one thing about a creature, such as its Defenses or what it resists). It enters [[Chapter 6: Basic Actions|Chapter 6]] together with Foundry.

### Push Through

**Encounter · 0R** · *You've been tired, scared and hurt before. You kept going then, too.*

- **Target:** You
- **Interrupt:** You would gain Daunted, Dazed, Exhausted or Slowed.
- **Effect:** You ignore that condition until the end of your next turn, through the AP you regain at its end (see [[Chapter 8: Conditions|Ignoring a condition]]). If you use this on your own turn, your next turn is the one after it. If you would gain several of these conditions at once, choose one.
- **Special:** A condition that takes AP once and then ends (Dazed, or a Slowed with no duration) takes none from you and ends.

> [!example]
> A goblin's net would make Mark Slowed 1. He uses Push Through: at the end of his next turn he regains all 4 AP, and the Slowed ends.

### Never the Same Way Twice

**Encounter · 0 AP** · *You never do it the way they expect.*

- **Effect:** Your next Action this turn doesn't trigger enemies' [[Reactions]].

## Dwarf

*Broad, dense and close to the ground: slow to move, and slower to be moved.*

- **Attributes:** Body +1, Mind +1, Instinct +1, Appeal −1
- **Health:** Vigor +4, Resolve +1
- **Speed:** 4
- **Reach:** 1
- **Steadiness:** 1
- **Size:** Medium (3)

**Choose one feature.** *Quick build: Stone Blood.*

- **Stone Blood** (Encounter, 0R): when you become Bloodied, you gain Guard.
- **Rooted Line** (Encounter, 0R): when you or an ally within your Reach would be moved by force, all of you are harder to move for a round.
- **Stone-Sense** (Passive): you feel the creatures that stand on the ground near you, even the ones you can't see.

### Stone Blood

**Encounter · 0R** · *You bleed slower than they expect.*

- **Target:** You
- **Trigger:** You become [[Bloodied]].
- **Effect:** You gain [[Guard]] 6.

### Rooted Line

**Encounter · 0R** · *Where you stand, the line holds.*

- **Target:** You and each ally within your Reach
- **Interrupt:** A target would be moved by [[Forced Movement]].
- **Effect:** Each target's [[Steadiness]] increases by 2 (1 round). It counts against the Forced Movement that set this off.

> [!example]
> Drak, a Dwarf, stands beside Lana when an ogre's Shove would make her Pushed 3. Drak uses Rooted Line: for 1 round his Steadiness is 3 and Lana's is 2, and she is Pushed 1.

### Stone-Sense

**Passive** · *The ground tells you who walks on it.*

- **Passive:** You have **Lesser Tremorsense (4 sq.):** you perceive creatures within 4 squares as Obscured, if they are on [[Rules Every Sense Follows|your ground]] and no thick wall is between you. Like every sense, it never ends Hide (see [[Rules Every Sense Follows]]).

## Elf

*Light, quick and keen-eyed, with old magic in the blood: the body gives before the mind does.*

- **Attributes:** Mind +1, Appeal +1, Instinct +1, Body −1
- **Health:** Vigor +1, Resolve +4
- **Speed:** 6
- **Reach:** 1
- **Steadiness:** 0
- **Size:** Medium (3)

**Choose one feature.** *Quick build: Light Step.*

- **Light Step** (Encounter, 0 AP): for a turn, your Advances trigger no Reactions and ignore Difficult Terrain.
- **Sharp Eyes** (Encounter, 1 AP): you Seek, and your allies perceive what you find.
- **Unbound Mind** (Encounter, 0R): one Save against magic is Favored.

### Light Step

**Encounter · 0 AP** · *You cross ground others stumble over, and nobody quite catches you.*

- **Effect:** Until the end of your turn, your Advances don't trigger Reactions and ignore [[Difficult Terrain]].

### Sharp Eyes

**Encounter · 1 AP** · [Subtle] · *Nothing moves at the edge of your sight without you knowing.*

- **Effect:** You [[Seek]] (1A). For each creature that Seek lets you perceive better, every ally within 10 squares who can see or hear you perceives that creature as well as you now do, never better than their own senses allow. As with [[Point Out]], this lasts until that creature uses [[Hide]] again.

### Unbound Mind

**Encounter · 0R** · *Your blood remembers older magic, and does not bow to it.*

- **Target:** You
- **Interrupt:** You would make a Save against a [Magical] Action (every [[Spells|spell]] is one).
- **Effect:** That Save is [[Favored and Doomed Rolls|Favored]].

## Folk Arts

> [!tbd]
> **The folk Art lists are not written yet.** Each folk will have three or four Arts of its own, which you can pick at an Art level (3, 7, 11 and 15) in place of a skill's Art (see [[Skill Points]]). [[Sight Senses|Dim-light Sight]] is on the Dwarf's list and the Elf's: until then, no folk sees better in the dark than another. The lists wait for the first skill Art list.
````

## What the rewrite changes, at a glance

| | Now | Rewritten |
|---|---|---|
| Lines | 92 | 143 (the nine headings, the three "Choose one" lists, two examples; no rule added but the marked readings) |
| A feature | a run-on paragraph, no anchor | a heading, a Frequency · cost · Flavor line, labeled lines |
| Intro | 4 blocks and an open box | 4 blocks, no box; when you choose, what the numbers are, how a feature reads |
| Each folk opens with | numbers | one line of description, numbers, the choice in plain words, then the features |
| Open boxes | in the intro; after the wrong feature | under Quick Study; under "Folk Arts" at the end |
