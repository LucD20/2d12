# Making cards: the guides

How to make a class, an Action, a Talent, a spell or a creature that fits 2d12. Each guide holds only what is current. The reasons stay in the design records.

| Guide | State |
|---|---|
| `wording.md`: how a card is written | **written 2027-01-01** |
| `frame.md`: the roll, the Defense, the traits, the names of Boons and Banes, what adds up | **written 2027-01-01** |
| `principles.md`: what every card is for, and how to work with Lucas | **written 2027-01-01** |
| `checklist.md`: 32 questions before a card goes to Lucas | **written 2027-01-01** |
| `action.md`, `reaction.md` | **written 2027-01-01** |
| `talent.md` (Combat and Skill Talents), `spell.md`, `class.md` | **written 2027-01-01** |
| `creature.md`, `gear.md` (weapon, shield, armor), `folk.md` | **written 2027-01-01** |
| `numbers.md`: how to price a draft with the Ruler | **written 2027-01-01**; the bands beside the Techniques' are Lucas's to set |
| `foundry.md`: the card's file, the Effects gate, the ratings | **written 2027-01-01** |

**Where to start:** `principles.md`, then the guide for your kind of card, then `frame.md` and `wording.md` while writing, `numbers.md` for its price, `checklist.md` before showing it. `foundry.md` only after Lucas approves.

**Check a card's wording:** `python3 book/tools/check_cards.py "Card Name"`, or `--file draft.json` for a draft.

**Where the rules come from:** `step-1/` (the rules gathered and checked, Lucas's answers in `step-1/QUESTIONS.md`). **When Lucas decides something about cards,** log it in `book/rules-backlog.md` and change the guide in the same commit.

**Not in any guide yet:** magic items ("never items should simply have numbers"), the Boss, a class above level 2, spells above Circle 1.
