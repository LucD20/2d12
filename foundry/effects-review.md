# The Effects review (2026-12-26, v0.1.FX)

Lucas: "Place a few agents to review the effects code, see if there is any 'effects merge' that would be worth it, see if there are ways to simplify it and error on the code. Keep note this is for people to homebrew their own things in the future [...] it needs to allow most automations, similar to pf2, but better since pf2 locks you out of some features."

Four agents read the code. Two Fable reviewers checked every finding before it was built, and every change after. What was built is in the changelog (v0.1.FX). **Nothing was tried in Foundry.** This file keeps what is still open; the recipes that work today are in `effects-recipes.md`.

## Is a merge worth it?

- **The ten rule types: keep them.** Each has its own readers and its own words, and merging two would only move the choice into a longer list. One overlap is left, question 1.
- **The Effects we ship: no.** The best case found (Borrowed Pace with its Bound twin, Anointed in Ash with its Tier 2 twin) saves 2 items, loses "(Bound)" on the token and makes both harder to read.
- **The code: yes, and it is done.** What an Action knows about itself (its name, Traits, AP, Path, weapon) was put together in 19 places, each with something missing. It is one function now (`rulequery.mjs useFactsOf`). The rules at a moment share one runner (`automation.mjs momentRules`, `onceOk`, `giveFromRule`), and the Speed, the lights and an encounter's end have one reader each.
- **Splitting `fxrules.mjs`: not now.** It is long, but its parts read each other; a split would move lines and fix nothing.

## Questions for Lucas

Each has Claude's advice. Until he answers, the check refuses what doesn't work, so nobody writes a rule that does nothing without being told.

**What a rule can do:**
1. Two rule types say "at this moment, gain this Effect" (`grants` with a moment, and `atMoment`). Keep one? Yes: `atMoment`. The old Archer and Paladin cards and the Escalation block would be rewritten with it.
2. May a Feature or a piece of gear give an Action, a light or Guard while it is carried? Yes for the Action and the light; Guard stays an Effect's.
3. "Knows Flame Lash while Bloodied": decided once, or kept up to date? Kept up to date, like every other rule.
4. Three things at "becomes Bloodied, Strained or Down": give an Effect, post a message, and answer the creature's own change. Build all three.
5. "When it rolls a Tier 3, its Escalation rises": only a roll against the creature counts today. Build the roller's own side.
6. Turn-end damage on a Feature ("you take 1d6 at the end of each of your turns"). Build it.
7. "Once a turn" when it deals damage. Build it.
8. A roll asks how far its target is ("1 Boon within 2 squares"). Build it.
9. A Feature that goes off by itself never answers its own creature ("when you down an enemy"). Let it.
10. A Reaction at the start of a turn ("an enemy starts its turn next to you"). Build it.
11. "Set a Defense to N" was offered and did nothing. Stop offering it until a card needs it.

**What a rule means:**
12. Damage a creature deals to itself, or with no creature behind it (a fall): does "when it deals damage" fire? No; "when it takes damage" does.
13. A creature inside an area stops fitting the row ("Bloodied creatures inside"). Built: it keeps the Effect until it leaves. The other way can loop.
14. "3 rounds" given before the fight. Count from its origin's place once Initiative is rolled.
15. An Effect that isn't a Lingering but says Shake Off ends it. Allow it, with one line in the book.
16. "Its origin's DC" has two answers (13 on Shake Off's label, 11 + the highest Modifier on the Save). Since v0.1.0 an Effect keeps its Action's DC: use that for both.
17. Two rules change the same Action's AP cost, or the same Rally. The best for the creature counts.
18. The same Effect from two creatures, with a rule about its origin ("can't react to its origin"). Count it once for each of them.
19. "Speed becomes 10" can only lower a Speed. Let it set the Speed, up or down.
20. Two casters each give a Speed limit: which counts depends on the order today. The lower.
21. A rule after an Action asks about its target, and the Action has several. It holds if any of them fits.

**The editor and the data:**
22. An `@Effect` chip carries its length ("2 rounds"), so one Effect serves two Tiers. Yes.
23. A caster class is found by its name ("Witch Hunter" would get the Witch's spells). Move it into the class item.
24. The keys the item sheets don't show (about thirty): add controls, or a `{ }` view of the whole item. The view first.
25. Words on shipped cards ("Ignores Difficult Terrain" or "They ignore Difficult Terrain"), and a last sentence for any term the sentence left out. Show both lists first.
26. "The stacks" of a class with two counters. Settled by the second proposal below, if you want it.

## What could come next, in this order

Each is a new option, so it needs Lucas's yes (the Effects gate).
1. **Count an Effect's value** ("1 Boon for each 2 Rage"): a term reads yes or no today.
2. **An Effect as a cost** ("spend 3 Fury"): a Version's price next to Surge.
3. **A number from the event** ("heal half the damage dealt"): after question 9.
4. **The game's lists from the world** (a new Trait, damage type or weapon property), as the Tags setting does.
5. **An Effect that is ending** ("when it ends, it explodes"), and its rounds left as a number.
6. **A count of uses** ("the next 3 Strikes").
7. **The damage type of an Action changed** by a rule, then an element chosen when it is used, then a summoned creature.
Left out: a reroll (the game has Favored) and a swap (the `@Swap[]` chip does it).

## Known gaps

