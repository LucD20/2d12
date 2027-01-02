# Wording: how a card is written

For every card in the game. Then run `python3 book/tools/check_cards.py "Card Name"`: it checks what a script can in the rules marked ✓. Every card still needs a reader. For a draft: `--file draft.json`, a file with `{"cards": [...]}` and the fields of a live card: copy one of the same kind from `book/cards/stage0/` (a spell also has `ranks` and `overcast`). Chapter 1 ("Roll Effects" to "Rules Language") is the full source.

**The test of every line (in a fight):** could two players read it two ways? Ask whose turn, which creature, before or after the roll, and until when. About a third of all past mistakes were here. Outside a fight, open words are wanted: give an idea and an example.

## A card, line by line

> **Harrying Shot** · At-will · 1 AP
> *You loose a shot meant to rattle, close enough that they flinch.*
> [Archer, Power, Ranged, Strike]
> **Distance:** 10 sq. **Target:** One creature
> **Attack:** Power vs. Instinct DC
> **Tier 1:** [R] 1d4! Ps.
> **Tier 2:** [V] 1d4! Pi + [R] 1d4! Ps.
> **Tier 3:** [V] 1d6! Pi + [R] 1d4! Ps.
> **Critical:** [V] 1d4! Pi + [R] 1d4! Ps.
> **Bloodied:** On a Tier 3, the target is Daunted of you (EoT).

## The top of the card

1. **The order:** name, Frequency, cost; Flavor; traits; Distance and Area; Target; then the body.
2. ✓ **Frequency:** At-will, Turn, Round, Encounter, Daily, Encounter Zenith or Daily Zenith. Everything with a cost has one. A card with no cost says `Passive`.
3. ✓ **0 AP or 0R:** usually Encounter, rarely Round. At-will or Turn only for a very circumstantial card. A card may cost only Surge (Cleave Through).
4. **Traits:** the builder sorts them. A spell's Path and School go on the bar, not with the traits. A spell from the grid has no class trait; a class's own card has it.
5. **Category and level** stay in the file. A Talent's category ("Combat Talent", "Skill Talent") is printed on its card, because other cards name it (decided; the book doesn't print it yet).
6. ✓ **Target:** every Action has one. "You" when it affects only its user (a Reaction that answers a creature can name them: Slip Away). None when it changes only the ground or squares.
7. ✓ **Count targets in words,** and never "up to": "Two creatures" is one or two. Write "You must target two creatures" when it needs both. Distances, areas and values are numerals.
8. **Distance:** "5 sq.", "Reach", or "Weapon" (the weapon's Range). A creature's card writes "Reach (1)".
9. ✓ **Line of Effect is always needed,** so don't say it. Write only the exception: "(no Line of Effect needed)".

## The body

10. ✓ **Write lines in the order they happen:** Requirement; Interrupt or Trigger; Setup; an Effect before the roll; the Attack or Save; the Tiers; Critical; then what happens after. A Special about the roll goes above the roll. A line that reads the Tiers goes below them.
11. ✓ **Reactions.** When you choose who it is for, give a Target ("One ally") and write the moment about "the target". When the moment chooses, write "An enemy ..." and "Target: The triggering creature". When it is for you: "Target: You", and the moment says "you". The moment names what happened ("damages you"), never "after the Strike resolves". Interrupt or Trigger: Chapter 2, "Reactions".
12. ✓ **"On a Tier 2 or 3, ...":** with the "a". Without those words, an Effect happens whatever the roll.
13. ✓ **A Tier that does nothing says "No effect.",** on a player's card and a creature's. Never "0.", and never a missing line.
14. ✓ **Damage:** the pool, the dice, the subtype: `[V] 1d8! Fi`. Weapon damage takes the weapon's subtype: `[V] 1[W] + [Mod]`. Then ";" and the rest: `[V] 1d8! Bl; Prone.` A creature's damage is whole: `[V] 5 + 1d6 Sl`. A card with no Attack and no Save has no [Mod]: name the Modifier ("8 + your Arms Modifier"). Dice shapes: `book/dice-guide.md`.
15. ✓ **Each Tier writes its whole result.** On a Save, the Tiers are the target's result: Tier 1 is the worst for them, Tier 3 the best. On a class's card, Tier 3 adds something beyond the weapon's own Tier 3. No Tier rule binds a Talent: the script only asks.
16. ✓ **A Version** is the same Action at another cost; a **Mode** is another thing at the same cost. Don't write the same Tiers twice: "As the 2 AP Version, with ...".
17. ✓ **Durations:** (EoT), (1 round), (EoE), Fading, Toggle, "this turn", "your next [Strike] Action", or "until" an event ("until they use a Move Action"). Never "until your next turn" or "save ends". A held spell says "while woven" or "while sustained".
18. **EoT is the end of the affected creature's turn.** Gained on another creature's turn, it lasts until the end of their next one: mind it on a Reaction. If it ends with yours and it is on someone else, write "until the end of your turn". Put "(2 rounds)" last in a short line; open a long one with "For 2 rounds, ...".
19. **Bloodied and Strained.** Above the roll: the target already is. After the Tiers: this damage counts. The line still does something on a Tier 3. It usually reads the state the card's own damage doesn't cause; the other way is allowed but uncommon.

## The words

20. ✓ **A creature is "they", always.** "It" is a thing. If "they" could be two creatures, say "the target".
21. ✓ **"Advance 5" is already up to 5.** The same for Evade, Pushed, Pulled, Slid and Reposition.
22. ✓ **Values:** "Guard 3", "Slowed 2 (1 round)", "Provoked 1 by you", "Resistance Fire 2". Name a Boon or a Bane only on purpose: "1 Boon (Support)".
23. ✓ **A name no other card has,** and none another game is known for ("Evil Eye is PF2e name").
24. ✓ **Flavor:** one sentence, "You ..." or "Your ...", present tense: what is done and seen. No mood line. A creature's Flavor has no set form.
25. ✓ **Every sentence ends with a period** (not the Attack, Save, Distance or Target line). No em dashes, no curly quotes. *A habit of the live cards, not a decision.*
26. **Brackets:** "a [Strike] Action". [Melee, Strike] needs both; "[Melee] and [Strike]" is either. A weapon property has no brackets: "a Light weapon".
27. **"Can" is a choice;** a plain verb is not.
28. **Say how often a repeatable bonus works:** "once a round", and "once per creature" where it fits.
29. **Use the book's word.** If a card needs a word with no rule, the rule is written first. Not written yet: Charmed, Control, Confusion, Poison.
    **The ground has its own notation** (Chapter 3): `[HT: Entering, Turn]` harms who enters or ends a turn there; `[OT: Obscured]` or `[OT: Hidden]` blocks Sight; `[Wall: Low, 5 or 1 AP]` or `[Wall: Full 1, 5 or 2 AP]` is a wall and what breaks it; "Difficult Terrain" is written out. Say how long it lasts, and "in an unoccupied square" for a wall.
30. **Don't explain a rule the book has.** Link it: `[[Slid]]` (*the link is a habit, not a decision*).
31. **An Action inside a Feature or a Talent is its own card,** unless it is tied to that Feature or adds something more (Judge, Living Stone). A Talent that gives one Action is that Action, with the same exception.

## Mistakes that were made, and the fix

| Written | Why it fails | Write |
|---|---|---|
| Target: Up to two creatures | rule 7 | Two creatures |
| Tier 1: 0. | rule 13 | No effect. |
| gain 3 Guard | rule 22: it reads as adding to your Guard | gain Guard 3 |
| your Escalation is 6, it still takes the damage | rule 20: what is "it"? | they still take the damage |
| On Tier 3, Pushed 1 | rule 12 | On a Tier 3, the target is Pushed 1 |
| the first time in a turn-cycle a creature tries to leave | one creature in all, or each one? | each: "the first time each creature tries to leave in a turn-cycle"; one in all: "once a round, when a creature tries to leave" |
| you and your allies also gain the 1 Bane against [Ranged] Actions | who takes the Bane? | [Ranged] Actions against you and your allies take 1 Bane |
| Before entering a square of the Area, make a Save | every square, forever? | The first time a creature enters the Area on a turn, they make a Save. |
