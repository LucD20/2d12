# Checklist: before a card goes to Lucas

Answer each question for the card as it is written, not as you meant it. A "no" is fixed, or explained in the proposal. The script answers the ones marked ✓; the rest need a reader.

## Before writing

1. Have I read (the records are listed in `README.md`) what Lucas last decided on this card, this mechanic and these numbers? Is every card I compare it with in the book (not in `book/cards/set-aside.txt` or `archive/old-cards/`)?
2. Can I say in one sentence what it is for? Is that this class's, creature's or item's job?
3. Would it still be right with every creature and class the game will have?
4. Beside its siblings and the Basic Attack, is there a clear moment to pick each one?

## The idea

5. Does the Flavor show what is done, and do the roll, the Defense, the damage and the dice match it?
6. Looking at the whole kit, does enough of it do more than damage, a bonus or the usual condition?
7. ✓ Is the name used by no other card? And is it free of another game's signature? (The script knows only our names.)
8. If anyone could already try this, does the card make it better without making it feel forbidden without it?

## The words, read aloud, slowly

9. Does every sentence say **who**: which creature, whose turn, ally or enemy, you or the target?
10. Does every effect say **when**: before or after the roll, on which Tiers, how often, for each creature or in all?
11. Does every lasting effect have a duration (or a reason for none), and a turn on which it matters?
12. In a fight, is every rules word in the Glossary or defined on this card, and used with that meaning? For a card outside a fight: does it give the table an idea and an example?
13. Walk through it step by step: target, path, roll, damage, where everyone ends. Does each step obey Chapters 1 to 3 and 7?
14. In a fight, does a rule exist for everything it makes or asks for, the failed case too?
15. If I delete each sentence in turn, does play change each time?
16. ✓ Does it follow `wording.md` and `frame.md`? Run `python3 book/tools/check_cards.py --file draft.json`.

## Each part earns its place

17. Does each Tier add something to the one below? Is an empty Tier 1 meant?
18. Does each conditional line, Overcast stretch and Version still change something on the best roll?
19. Would someone choose each Version, stretch or pick, and is none the choice every time? For 0 AP or 0R: is there a reason to wait or refuse?
20. Is it one main thing, with at most one rider? (A Round Action or a Reaction; not a spell.)

## The numbers

21. Is it priced by the Ruler, on this exact text? If the Ruler can't read something, does the proposal say "not priced"?
22. Is it worth more than the other uses of the same AP, without passing what its Frequency and AP should give (`numbers.md`)?
23. If it waits for a trigger: how many rounds of a fight does it come up in? Neither all nor almost none.
24. Is the worst roll bearable for its cost and Frequency?

## At the table

25. Is it fair on a boss? Repeated every round? Used on yourself or an ally? Used outside a fight?
26. Does it stop another creature's turn, or move inside it? If so, is that paid for, and does the proposal say it?
27. What must the table remember, and until when? Write the count in the proposal.

## Before it goes in

28. Does any chapter, class page, sibling card, the Foundry data or a second file say this differently? If it changes a rule, have I reread every card that uses that rule?
29. Can Foundry build it with the rules it has (the Effects gate)? Is its automation rated honestly?
30. After the last fix, has someone who didn't write it read it, from the text alone?
31. Does the text pass `book/research/ai-writing-signs.md`?
32. Has Lucas approved it? Is it logged, its open item ticked, and the book built? Are my assumptions listed?

## The mistakes made most

Out of 239 counted or sampled in the audits, the Level 2 review and the records (`step-1/G-mistakes.md`). Many come from one careless batch, so read them as a guide to where to look.

| Mistake | Cases | Questions |
|---|---|---|
| Two readings | 64 | 9, 10 |
| Too weak, or too strong | 39 | 21 to 25 |
| Two texts disagree, or the book and Foundry do | 32 | 28, 29 |
| A rule broken, or not written | 28 | 12 to 14 |
| A line, Tier or choice that does nothing | 19 | 17 to 19 |
