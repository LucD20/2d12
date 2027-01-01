# Creating features: how a class's cards are made now

**Started 2026-12-04 with the Scoundrel**, as CLAUDE.md asks: "Writing cards with Lucas", the PC budget and the class charter's sections 1 to 5 were archived on 2026-12-04 (`archive/old-notes/`), to be rebuilt with the next class from what is decided now. This file is that rebuild; it grows one section at a time, as the Scoundrel's decisions settle a rule for every class. Until a section is here, the archived text is history, and the binding rules are `class-charter.md` ("Rules learned", 23 rules) and `card-structure.md`.

**What it will hold** (each section added when a decision makes it): the shape of a class at levels 1 to 4; the kinds of card; the budget and its anchors; how a card's lines are priced; which Defense a card targets; Bloodied and Strained lines; Versions.

## The shape of a class (from the book's three classes, 2026-12-04)

| Level | Every character of the class has | The player chooses |
|---|---|---|
| 1 | two Features (the identity mechanic and one more) and two Basic attack cards (a line on the shared Basic Attack; the class's own Power Basic attack) | a Hallmark Action (of 2), a Hallmark Reaction (of 2), a Skill Talent |
| 2 | the Escalation hook | an Encounter Pick (of 2), a Talent |
| 3 | | a Skill Talent |
| 4 | the Apex, two class upgrades, Stage 1's numbers (`talents-design.md` T18) | |

Gone: class Arts (Arts come through skills and Folk: `skills-design.md` A1) and the Escalation Passives' list. A class may have a mechanic of its own with its own counter (Lucas, 2026-12-01, the Sorcerer).

## Which Defense a card targets (Lucas, 2026-12-04)

Lucas, on the Scoundrel's Needling Word: "we might have been underusing a interesting mechanic: why not target the target's Appeal DC with it instead?"; then "i feel the archer's power could target instinct instead too. We have been sleeping on this I would say. This goes in the new 'creating features' right?"

- **A card chooses the Defense its fiction hits,** not Ward Defense by default. Chapter 2's Defenses offer four: Armor Defense (a blow that armor stops), Ward Defense (magic and the uncanny, what a ward keeps out), and the Attribute DCs, 11 + the target's Attribute: **Body** (strength, toughness: a blow to knock it down or back), **Instinct** (reflexes, senses, gut: a shot that makes it flinch), **Mind** (reason, will, fear, illusion), **Appeal** (presence, how others see it: a taunt, shame, a lie). Chapter 5, "The Four Attributes", says what each covers.
- **Who rolls still follows the card's traits:** an [Arms] card rolls the Arms Modifier, a [Power] card the Power Modifier, whatever Defense it targets ("Power vs. Appeal").
- **The price:** at level 1 a creature's Attributes are −1 to +3 (usually +3 or +4 in all), so most Attribute DCs are 10 to 12, against Defenses of 12 to 14. An attack against an Attribute DC lands a little more often (about +10% on a Tier 2 or 3 at a 2-point gap); weigh it in the card's analysis.
- **The risk at later Stages:** Modifiers grow to +4; an Attribute DC grows only by Stage increases. The Bestiary's higher Stages must raise creatures' Attributes, or these attacks get easier each Stage (`bestiary-design.md`, "Not rebuilt yet"). Settled with Stage 1's numbers.
- **Applied so far:** the Scoundrel's Needling Word (Power vs. Appeal). **Proposed:** the Archer's Harrying Shot vs. Instinct (`rules-backlog.md`, "ATTACKS AGAINST AN ATTRIBUTE DC").

## Bloodied and Strained lines (Lucas, 2026-12-04: "remember, cards should have some strained/bloodied entries")

Cards carry Bloodied or Strained lines where they fit. Where a line is written decides when it counts (Chapter 2, Effect Timing): above the Tiers, the target must already be Bloodied or Strained when the Action is used; after them, it counts once the damage lands.

## Limits on a repeatable bonus (Lucas, 2026-12-04, on the Scoundrel's Low Blow: "THe way its written, it feels like it can be used non stop")

A line that lets a once-a-turn effect happen again says how often in its own words: a number a turn and, where it fits, never twice on the same creature.

## A line that raises a value has room on every Tier (Lucas, 2026-12-04, on Get Under Its Skin)

Lucas: "nothing is worse than having an ability not triggering at the highest possible result."

- **A conditional line must still do something on the best roll.** When a Bloodied, Strained or other line raises a value (a condition's number, a die, a distance) and the value has a cap, write each Tier below the cap, so the line improves the Tier 3 too. Taunted's cap is 3: a Tier 3 of Taunted 3 with a "+1, at most 3" line would make the best roll the one result where the line does nothing. So the Tier 3 writes Taunted 2 and gets its edge another way (a bigger die, a longer duration: Fading).
- **The test, for every card:** read the line against the Tier 3. If it changes nothing there, lower the Tier 3's value and pay it back in something else.

## Siblings differ in what they deal, not only in what they do (Lucas, 2026-12-04: "too similar: same extra damage dice, same damage")

Two cards offered as a pair (a Hallmark of 2, an Encounter Pick of 2) differ in their damage too: a different pool, die or shape, matched to what the card is about, never the same damage lines with a different rider. Where the class has Bloodied and Strained lines, each card can feed its own (Vigor toward Bloodied, Resolve toward Strained).

## Which threshold a card's line reads (Lucas, 2026-12-04, on the Scoundrel's Hallmark Actions)

**Changed (Lucas, 2027-01-01: "Let's change it yeah. This is allowed but should be uncommon."):** any class's card may read the threshold its own damage drives, not only the Scoundrel's. It stays uncommon: the other threshold is the usual choice, and a card that feeds itself is still evaluated by the three points below. Where the text below says "only where Lucas says so", this line wins.

Lucas: "Normally, an action shouldnt have the strained if its main damage (the highest) is the one who drives it towards it (like Get under its skin should have Bloodied entry normally), but scoundrel is the class that takes advantage, a bit rules bending. You can add this to the card build. We need to just evaluate really really carefully."

- **The rule:** a card's Bloodied or Strained line reads the threshold its own main damage does **not** drive. A card whose largest damage is Vigor ([V]) gets a Strained line; one whose largest damage is Resolve ([R]) gets a Bloodied line. The line then rewards what another card or an ally did to the target, and a card never feeds itself.
- **"Main damage"** is the larger part of the card's Tier 2 damage at its average (for a weapon card, the weapon's [V] 1[W] + [Mod] against any added die). A card that deals only one pool has that pool as its main damage.
- **The exception is a class's own mark, and only where Lucas says so.** The Scoundrel "takes advantage": its cards may read the threshold their own damage drives. Each such line is evaluated carefully, in its card's analysis:
  1. **Where it is written.** After the Tiers, the line fires when this hit makes the target Bloodied or Strained (Chapter 2, Effect Timing), so the card feeds itself in one roll. Above the Tiers, the target must already be Bloodied or Strained: the card feeds the next use, not this one. A self-feeding line goes above the Tiers unless the analysis shows the same-hit case is fine.
  2. **How often it fires.** When in the fight the target crosses the threshold, and whether the card's damage alone gets it there.
  3. **What it adds over the line it replaces,** priced as any line; never more than the class's other cards' Bloodied and Strained lines by default.

## Price against the whole game (Lucas, 2026-12-05)

A card's worth, and every finding about it, is judged against the Standard and every creature, class, party and situation the game will have, never today's roster, one creature's numbers, the last playtest, an old example or a deprecated card. "Strained lines rarely fire because a Standard is Bloodied first" was withdrawn for this: across the game's creatures and parties it says nothing. Before writing a finding, ask whether it would still hold with everything the game will have.

