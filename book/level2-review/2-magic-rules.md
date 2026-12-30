# Batch 2: the magic rules (Chapter 10 and its records)

## 1. Verdict

- **Keep:** Zenith, Surge in an encounter, Heighten, "each" stretches, Overreach's price, Illusion, [Woven], [Sustained], Dismiss, Lost.
- **Fix (small):** Knowing the spell (F1), Out-of-Combat casting (F3, F5, F6), Surge outside an encounter (F7), Small Magic (F6), Overreach and held spells (F8), the records (F10).
- **Fix, and Ask Lucas:** Counter (F1, F2, Q1, Q2).

## 2. Findings, worst first

**F1. Breaks play: "know the spell" has two meanings, and Counter has no answer when you don't know it.**
- `10-magic.md:72` and `07-traits.md:48`: your rank must be "at least **the casting's**" (Heighten included).
- `10-magic.md:114`: "if you know the spell (your ranks in its Path and School are at least its **base** ranks)".
- Spell Snag's Interrupt is "a spell you notice **that you can Counter**". Nothing says what happens when a caster who doesn't know the spell tries it and falls short: is the AP, Surge and Round use spent? A Kineticist, with no Schools, always hits this.
- Fix, replacing line 114: "When you could react to a casting with a Reaction that Counters, you learn whether you can Counter it and how much Heighten you need, even if you don't know the spell. If you can't Counter it, you can't use the Reaction."

**F2. Unclear: Counter never says what countering does.** `10-magic.md:112` gives only a comparison. A player will read "I Counter it" as "it is cancelled". Fix, first sentence: "**Counter** is a comparison, not an effect: the card says what happens. You can Counter a spell or a magical effect when your casting's rank (...) is at least the target's (...)."
- Same line: every non-spell magical effect counts as rank 1, whoever made it. See Q2.

**F3. Wrong: "until your next Sleep" ends the camp spells as the night begins.** `magic-rules-draft.md:163`: "Print 'until you complete a Sleep': an alarm 'until your next Sleep' would end as the night begins." Camp Alarm ("waking anyone asleep") and Ember Hearth ("keeps a camp warm") print it anyway, as do nine more. Fix, on all 11: "until you complete a Sleep".

**F4. Wrong for one class: the Fire Sorcerer can't spend Surge on a spell before rank 2, and has no Reaction.**
- The rank 1 spells that print a Surge cost are Water, Astral (3), Veil (2), Earth and Death. None is Fire, Air or Nature. Overcast needs a spare rank, so before 10 Mastery a Sorcerer (Fire and one School) has no spell to spend Surge on. A Fire Single Gate's "+1 starting Surge" (`20-kineticist.md:36`) has the same problem.
- The only Reaction spells are Earth, Astral, Death and Veil, all Abjuration. `17-sorcerer.md:20` says "your spells fill that role". Decision 136 says "the kit needs one Fire one".
- Fix: one Fire 1 • Abjuration 1 Reaction spell at 1R · 1 Surge. It closes both gaps.

**F5. Unclear: do Out-of-Combat Spells use your spells known?** `10-magic.md:47`: "You know one spell for each rank you have... choose a spell whose ranks you meet." As written, an Out-of-Combat Spell can take a combat pick. Decision 120 wanted the two never to compete; 146 reopened the number. Fix, added to line 47: "Out-of-Combat Spells don't count toward this number and can't be chosen with it: your class's level list gives them."

**F6. Wrong: two Small Magic and light lines break their own rule.**
- `10-magic.md:178`, Astral: "sense whether an object in hand is magical". Line 170 says Small Magic never "replaces a Check". Feeling magic is Arcana (`18-skills.md:21`), and decision 114 keeps magic out of a skill's work. Fix: "Trace a faint glowing sign in the air, make ink dry instantly, set a coin slowly spinning."
- `10-magic.md:166`: Out-of-Combat Spells "never grant... encounter terrain effects", yet Light-Stone and Ember Hearth shed Bright light 4. When a fight starts in a dark room, does the light work? Fix, added to line 166: "The light a spell sheds stays and works as any light source."

**F7. Unclear: the outside pool can be read as refilling when Momentum falls.** `10-magic.md:158`: it "drops to match Momentum whenever Momentum falls". Momentum 4, pool spent to 0, a Sleep: "match" reads as 3. Decision 86: "cut down to Momentum when Momentum drops below what you hold". Fix: "when Momentum falls below the Surge you hold, you lose the difference". `09-glossary.md:275` still says "You have none outside an encounter": "Outside an encounter, you have a separate pool equal to your party's Momentum."

**F8. Unclear: does Overreach's price end the spell it paid for?** Decision 105: "a held spell just cast is not ended by its own price". `10-magic.md:129` has no exception. No Overreach spell is held today. Fix, added to line 120: "If this damage makes you Strained, the spell you just cast isn't ended by it."

**F9. Consequence: a free drop allows the loop Dismiss was priced to stop** (`dismiss.md`). Veil Wall is [Sustained]: drop it (0 AP), attack (1 AP), recast (2 AP · 1 Surge), every round. It eats the round's Surge and hides both sides; leave it, and watch it.

**F10. Wrong: the records don't hold the batch.** Counter, Dismiss, [Unbound], Phantom, the Illusion trait and the outside rules have no entry in `decided.md` or among `magic-design.md`'s decisions. Lines now false:
- `magic-rules-draft.md:71`: "Nothing counters a casting."
- `magic-rules-draft.md`, sections 10 and 12: outside spells and small magic still open.
- `magic-rules-draft.md:76`: armor lowers starting Surge; Chapter 15 now charges 1 more on the first Surge spent.
- `magic-design.md`, section 8: outside spells, small magic and false damage "not written".
- `decided.md`, section 2: "an instant battle spell can be cast for its Surge [87]" (160 ended that before this batch).

**Polish.** "Combat spells" (`10-magic.md:148`) is undefined; write "A spell that isn't an Out-of-Combat Spell can't be cast outside an encounter."

## 3. The arithmetic

**Surge earned by each round, and the stretch cap (Escalation minus 1):**

| Momentum | R1 | R2 | R3 |
|---|---|---|---|
| 0 | 1, cap 0 | 2, cap 1 | 3, cap 2 |
| 4 | 5, cap 4 | 6, cap 5 | 7, cap 5 |

A Critical and a caster's level 2 feature each add 1 to both, once a fight.

- **Level 1:** no spare rank, so only printed costs. At Momentum 0 that is one 1-Surge card a round.
- **Level 2 (about 5 wins):** still rank 1 everywhere. New sink: the 1-Surge Combat Talents.
- **Level 3 (about 10 wins):** rank 2 in one word, if every point went there. That is one stretch a casting, from round 2 at Momentum 0. Heighten gives only +1 until rank 3 (20 wins).

The economy holds: tight at Momentum 0, loose at 4 (decision 74 accepts it).

**Heighten against Counter.** For a rank 1 counterspell with a printed 1 Surge:

| Casting's rank | 1 | 2 or 3 | 4 or 5 | 6 |
|---|---|---|---|---|
| Surge to Counter it | 1 | 2 | 3 | 4 |

One Surge from the attacker costs the defender about one more, and neither passes their own rank. So Heighten is a fair bid, neither mandatory nor pointless; the defender's edge is bidding second. But a naturally rank 6 spell costs the defender 4 Surge and its caster nothing extra, and a counterspeller who stays at rank 1 can't Counter rank 2 or higher.

At levels 1 to 3 it rarely matters: an NPC's rank is the highest its spells write (`14-bestiary.md:239`).

**Overreach.** 1d6! averages 4.2 Resolve. Three in a fight is 12.6, about a third of a Sorcerer's base 36 Health. The Ruler counts 0.4 Health saved for each point dealt. Grave Toll on one extra enemy deals about 5.3 on a Tier 2: worth 2.1, plus Winded, for 4.2 paid. Two extra enemies break even. Dear, not abusable.

## 4. Questions for Lucas

1. **Is a counterspell now an ordinary rank 1 spell?** Decision 99: "I mean all can exist. When we are making talents, we can make a counterspell talent tree", with "The base rule until then: no counter." Anyone with Astral 1 and Abjuration 1 can pick Spell Snag. Recommendation: keep it and record that it replaces 99.
2. **What rank does a creature's non-spell magic have?** Recommendation: its Stage + 1, unless its entry says otherwise.
3. **Zenith uses from Talents.** 2026-12-08: "I dont think I will create talents that grant uses no". 2026-12-28: "high-level Talents may grant extra uses after playtesting". Is the second yours? The book says neither. Recommendation: keep the second.

## 5. Good, keep

Heighten's cap at your own rank; Illusion (knowing gives 1 Boon, never immunity); one lasting outside spell at a time; separate Surge pools.

## 6. Unsure

- Heavy armor (`15-gear.md:271`): does its +1 on a spell with no Surge cost count as "the first time you spend Surge on a spell"? If so, at Momentum 0 a Heavy caster can't cast even Fire Bolt in round 1 (2 Surge needed, 1 held).
- Arcane Initiate opens a rank, and line 47 gives a spell for each rank. Is the Talent's spell that one? The card doesn't say.

## 7. Not checked

Spell and Talent balance beyond the cards quoted, Foundry, the research files' outside sources, the book's build.
