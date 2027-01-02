# The card's file, and Foundry

For after Lucas approves the card. The book first, then Foundry.

## The file

1. **Where:** `book/cards/stage0/<class>.json` (the Weaponmaster's is `fighter.json`), or `spells`, `ooc-spells`, `gear`, `folk`, `bestiary`, and the Talents' files. The fields are in `book/cards/README.md`. The chapter prints it with `@@CARD:Name@@`.
2. **Two copies:** the playtest cards of the Weaponmaster, the Kineticist and the Witch are also in `foundry/twod12/tools/party1-playtest.mjs`; a Skill Talent is also in `book/rules-src/18-skills.md`; weapon rows and armor are also in `foundry/twod12/tools/content.mjs`; a creature is also in Chapter 14. Change both.
3. **Names are unique** among the cards (our habit: Foundry and the links find a card by its name).
4. **Some buttons are read from the card's words.** After a change of wording, look at what the built card does.

## The Effects gate (mandatory)

5. **Read** `foundry/twod12/docs/EFFECTS-PROTOCOL.md`, then look for what exists: `foundry/effects-options.md` lists every option.
6. **If what exists does it,** write it as data: `rules[]` with a `ruleType` and a `when`. Never a card's name in the code. An Action holds only rules about itself; what using it does is an Effect its Version gives. A weapon property's rule goes in `config.mjs`, `weaponPropertyRules`.
7. **If it doesn't, stop.** Say what the card needs and the smallest reusable addition. The `effects-reviewer` agent reads it, then Lucas decides; it reads the diff again before the commit. A new option gets its row in `foundry/effects-options.md`.
8. **A card too odd to automate stays text.** That is fine. Never bend a card's rule to suit Foundry without asking.
9. **A Reaction** has a `trigger`, with one of the listed moments and a `when`.
10. **Rate it honestly:** Gold, everything runs; Silver, a small part is by hand; Bronze, a main part is. Say in `automationNote` what is by hand.

## Then

11. `cd book && python3 build_rules.py`: unresolved refs 0.
12. `python3 book/tools/check_cards.py "Card Name"`.
13. `cd foundry/twod12 && node tools/tests/run.mjs --strict`, and `node tools/check-paths.mjs` from the root.
14. Log it in `book/rules-backlog.md`, tick its open item, and release it as CLAUDE.md says ("A Foundry version").
