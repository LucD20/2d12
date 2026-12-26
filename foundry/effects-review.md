# The Effects review (2026-12-26, v0.1.3)

Lucas: "Place a few agents to review the effects code, see if there is any 'effects merge' that would be worth it, see if there are ways to simplify it and error on the code. Keep note this is for people to homebrew their own things in the future [...] it needs to allow most automations, similar to pf2, but better since pf2 locks you out of some features."

Four agents read the code. Two Fable reviewers checked every finding before it was built, and every change after. What was built is in the changelog (v0.1.3). **Nothing was tried in Foundry.** This file keeps what is still open; the recipes that work today are in `effects-recipes.md`.

## Is a merge worth it?

- **The ten rule types: keep them.** Each has its own readers and its own words, and merging two would only move the choice into a longer list. One overlap is left, question 1.
- **The Effects we ship: no.** The best case found (Borrowed Pace with its Bound twin, Anointed in Ash with its Tier 2 twin) saves 2 items, loses "(Bound)" on the token and makes both harder to read.
- **The code: yes, and it is done.** What an Action knows about itself (its name, Traits, AP, Path, weapon) was put together again in each reader, and each forgot something: "your Fire spells cost 1 AP" never held. It is one function now (`rulequery.mjs useFactsOf`). The rules at a moment are run by one piece of code (`automation.mjs momentRules`, `onceOk`, `giveFromRule`), and the Speed, the lights and an encounter's end have one reader each.
- **Splitting `fxrules.mjs`: not now.** It is long, but its parts read each other; a split would move lines and fix nothing.

## The questions, and Lucas's answers (2026-12-26)

Each question ends with Claude's advice, then his answer. "Yes" is his "Proposed": the advice stands and may be built; his other answers are in his words (typing slips corrected). **Built: 13, and in v0.1.5 (pack 1): 2's worn or held gear, 11, 12, 14 to 20.** 21 is in the book, not in Foundry. The build order: `foundry-backlog.md`, THE EFFECTS REVIEW. Until then the check refuses what doesn't work, with two exceptions it lets through: "Speed becomes N" above the creature's own Speed (question 19) and "a Defense becomes N" (question 11).

**What a rule can do:**
1. Two rule types say "at this moment, gain this Effect" (`grants` with a moment, and `atMoment`). Keep one? Yes: `atMoment`. The old Archer and Paladin cards and the Escalation block would be rewritten with it.
   - **Lucas:** Yes.
2. May a Feature or a piece of gear give an Action, a light or Guard while it is carried? Yes for the Action and the light; Guard stays an Effect's.
   - **Lucas:** "No, it must be either worn or held (if it is a held item)." So gear gives nothing while it is only carried (today carried gear's rules count). Read as: a Feature may give an Action or a light, as advised.
3. "Knows Flame Lash while Bloodied": decided once, or kept up to date? Kept up to date, like every other rule.
   - **Lucas:** Yes.
4. Three things at "becomes Bloodied, Strained or Down": give an Effect, post a message, and answer the creature's own change. Build all three.
   - **Lucas:** Yes.
5. "When it rolls a Tier 3, its Escalation rises": only a roll against the creature counts today. Build the roller's own side.
   - **Lucas:** "Does anything use this?" No: the three class hooks (Kindled Wrath, Thrill of the Kill, Swing and a Miss) are about other creatures, and a Critical's raise is a rule of its own. So: not built until a card needs it (Lucas: "yes").
6. Turn-end damage on a Feature ("you take 1d6 at the end of each of your turns"). Build it.
   - **Lucas:** Yes.
7. "Once a turn" when it deals damage. Build it.
   - **Lucas:** Yes.
8. A roll asks how far its target is ("1 Boon within 2 squares"). Build it.
   - **Lucas:** Yes.
9. A Feature that goes off by itself never answers its own creature ("when you down an enemy"). Let it.
   - **Lucas:** Yes.
10. A Reaction at the start of a turn ("an enemy starts its turn next to you"). Build it.
   - **Lucas:** Yes.
11. "Set a Defense to N" is offered, but it counts as a bonus of N, so at most +4. Stop offering it until a card needs it.
   - **Lucas:** Yes.

**What a rule means:**
12. Damage a creature deals to itself, or with no creature behind it (a fall). Today its own damage sets off "when it deals damage" and not "when it takes damage"; a fall sets off neither. Advice: only "when it takes damage", for both.
   - **Lucas:** Yes.
13. A creature inside an area stops fitting the row ("Bloodied creatures inside"). Built: it keeps the Effect until it leaves. The other way can loop.
   - **Lucas:** Yes (it stays as built).
14. "3 rounds" given before the fight. Count from its origin's place once Initiative is rolled.
   - **Lucas:** "Well, if I pass in-game time, it goes away. 1 round is 10 seconds, right?" Yes, in Foundry (`CONFIG.time.roundTime`); the book doesn't say it, and moving the clock ends no Effect today (tried in a script: a 2-round one is still there an hour later). To build: 10 seconds of the clock take 1 round off; what is left when Initiative is rolled counts from its origin's place.
15. An Effect that isn't a Lingering but says Shake Off ends it. Allow it, with one line in the book.
   - **Lucas:** Yes.
16. "Its origin's DC" has two answers (13 on Shake Off's label, 11 + the highest Modifier on the Save). Since v0.1.0 an Effect keeps its Action's DC: use that for both.
   - **Lucas:** Yes.
17. Two rules change the same Action's AP cost, or the same Rally. The best for the creature counts.
   - **Lucas:** Yes.
18. The same Effect from two creatures, with a rule about its origin ("can't react to its origin"). Count it once for each of them.
   - **Lucas:** Yes.
19. "Speed becomes 10" can only lower a Speed. Let it set the Speed, up or down.
   - **Lucas:** Yes.
20. Two casters each give a Speed limit: which counts depends on the order today. The lower.
   - **Lucas:** Yes.
21. A rule after an Action asks about its target, and the Action has several. It holds if any of them fits.
   - **Lucas:** "Per target, usually a rule that requires something about its target will likely need to reference all of the targets inside, but some might say 'If one of the targets is...'." So two wordings: each target is asked by itself (the default), and "if one of the targets is", asked once.

**The editor and the data:**
22. An `@Effect` chip carries its length ("2 rounds"), so one Effect serves two Tiers. Yes.
   - **Lucas:** Yes.
23. A caster class is found by its name ("Witch Hunter" would get the Witch's spells). Move it into the class item.
   - **Lucas:** "Didn't understand this one." Explained again to him on 2026-12-26: `magic.mjs classMagicPlan` looks for "sorcerer", "witch" or "kineticist" in the class's name to know how many Paths, Schools and spells it starts with. A homebrew "Warlock" gets none. **Then: yes,** "should be clear and the class-item-sheet should show 'how many paths/school ranks it starts, which are available (usually all), and if it already starts with any by default'."
24. The keys the item sheets don't show (about thirty): add controls, or a `{ }` view of the whole item. The view first.
   - **Lucas:** Yes.
25. Words on shipped cards ("Ignores Difficult Terrain" or "They ignore Difficult Terrain"), and a last sentence for any term the sentence left out. Show both lists first.
   - **Lucas:** Yes.
26. Feed on Misery says "to one such target". With two targets that have a negative Effect, both now take its extra die (before: all of them or none, by who was aimed first). Let the player pick the one? Yes, when that card is next touched.
   - **Lucas:** Yes (when the card is next touched).
27. "The stacks" of a class with two counters. Settled by the second proposal below, if you want it.
   - **Lucas:** Yes, so the second proposal below is approved.

## What could come next, in this order

Each is a new option, so it needs Lucas's yes (the Effects gate). **Approved: 2** (his answer to question 27). The others wait for him.
1. **Count an Effect's value** ("1 Boon for each 2 Rage"): a term reads yes or no today.
2. **An Effect as a cost** ("spend 3 Fury"): a Version's price next to Surge.
3. **A number from the event** ("heal half the damage dealt"): after question 9.
4. **The game's lists from the world** (a new Trait, damage type or weapon property), as the Tags setting does.
5. **An Effect that is ending** ("when it ends, it explodes"), and its rounds left as a number.
6. **A count of uses** ("the next 3 Strikes").
7. **The damage type of an Action changed** by a rule, then an element chosen when it is used, then a summoned creature.
Left out: a reroll (the game has Favored) and a swap (the `@Swap[]` chip does it).

## Known gaps

Found by the review, not fixed. None breaks a shipped card, except where it says so.

**At a roll or its damage:**
- A Bane the whole roll has (you are Engaged) goes only when the rule that ignores it holds for every target.
- A rule that ignores a Bane of the map (range, Engaged, Cover) isn't told the AP: a term about it never holds there. The check says so.
- A Retarget rolls the damage again but keeps the first target's extra damage for the new one.
- `@target.` in extra damage is the creature with the rule, not the roll's target, as in every other formula.
- "The next Roll" with less damage alone is never spent (the check says so); with a Boon in the same rule it is spent before the damage reads it.
- The damage of a Save window (`inline.mjs dealDamageEx`) says no source: a Resistance about who deals it doesn't count there.
- A roll's damage, a Defense and a Resistance can't ask how far the other creature is (question 8 is the same for Boons).
- An Attribute Check or a Save rolled from the sheet never ends an "until they roll" Effect.
- Dice text that isn't dice after the names are read (`3 / 2` gives 1.5): the book rounds up, the code cuts toward 0. One decision for every formula.

**At a moment:**
- "Once a turn" and "once an encounter" are kept in five places with three formats. To join before a moment can do more.
- An area "until the end of its origin's turn" stays when its origin is Defeated.
- Escalation raised at a roll is once an encounter for each creature, whatever the rule says.
- A chat card deleted by hand keeps what it gave. An Effect made by one roll and raised by another goes whole when the first is retargeted.

**Standing rules:**
- A Speed 0 creature that is Strained or Exhausted reads Speed 1; since v0.0.957 a minimum shouldn't raise a Speed already under it.
- An Exhausted Effect with its own Speed rule also drops Strained's -1.
- With Foundry's Skip Defeated off, the place of a Defeated creature counts one turn early.
- An Effect given with a duration before Initiative is rolled: question 14.
- `@cause.` in the AP a rule gives, or in a Zone's size, reads 0 and the check accepts it.
- A light set by hand on a token while an Effect lights it is overwritten. A token lit by an Effect from before this version keeps that light.
- An Escalation Passive outside its class's "Escalation N" section, with no rung of its own, counts at every Escalation.

**The editor:**
- On a Defense, Steadiness or Speed, "+ Only when…" offers nothing about who acts or the Action. Such a rule works, but it can only be typed in the `{ }` view.

**For the guide:** a Feature that goes off by itself (an Action with a trigger that isn't a Reaction) is used by no shipped card yet: try one in Foundry before showing it. Adding a Trait or a damage type from a module (`CONFIG.TWOD12`) passes the check in a script, and saving an item that uses one was never tried: don't promise it.
