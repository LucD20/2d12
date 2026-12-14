# Stacking: is "same effects don't stack, unnamed ones add up" a good direction?

**Date:** 2026-12-14. **Asked by Lucas**, after adopting the rule (Chapter 2, "Stacking"): "Stacking rules no longer seem to be the vision of the system. Same effects dont stack, and we already have named effects (field, support etc), so we can just focus on same effects stacking." and "We dont need to name all. Unnamed effects simply add up."

**What was read, and how far to trust it.** A quick pass, one researcher. Our rules were read in the repository (Chapter 1 "Named Boons and Banes", Chapter 2 "Stacking", Chapter 4 Guard, Chapter 8's first lines, `book/rules-src/README.md`). Lucas's private rulebooks (4e, 13th Age 2e, DC20) were not attached. Related notes, not repeated: `condition-sources.md`, `durations.md`, `escalation-and-guard.md` (Guard).

**No outside page could be opened:** every host tried refused the reader (2e.aonprd.com, steelcompendium.io, paizo.com, enworld.org, rpgbot.net, pelgranepress.com). So every outside opinion here is a **[lead]** (a search tool's summary of a page nobody opened) and every outside rule is **[memory]** (what Claude knows of the book) unless a lead confirms it. Check before quoting.

**Other games' rules and opinions, and Claude's arithmetic. Nothing here is decided.**

---

## 1. Takeaways

1. **The direction is the one most modern tactical games took, and it is sound.** "The same thing doesn't stack with itself, the highest applies" is the rule of D&D 5e, Pathfinder 2e, 13th Age, 4e and Draw Steel. Nobody was found complaining about that half.
2. **The half that decides everything is what happens between *different* effects.** Games that let different sources add freely (D&D 3.5, Pathfinder 1e, 4e's untyped bonuses, 5e's differently named dice) are the ones with runaway stories. Games that bound it (Pathfinder 2e's three types, Lancer's and Shadow of the Demon Lord's "keep the highest die", Draw Steel's 2 edges) are the ones praised for it.
3. **2d12's Boons and Banes are already bounded like the praised games** (same name 2, 4 in total). **Bonuses to a value are not:** an unnamed +1 to a Defense has no ceiling but the design rule "+1, rarely +2, never per X". That rule limits one card; it does not limit how many cards land on one creature.
4. **A design rule held by discipline is what eroded elsewhere.** 4e's untyped bonuses and 5e's "different name, so it stacks" were both safe on day one and were opened up by later books, card by card.
5. **Verdict: keep, with small changes** (section 5): close the wording gaps, and give bonuses to a value the ceiling Boons already have, or make the naming rule cover them.

## 2. The games

| Game | The rule, in one line | What went right | What went wrong |
|---|---|---|---|
| **D&D 3.5 / Pathfinder 1e** [memory] | About 18 bonus types (armor, deflection, enhancement, morale, luck, sacred, insight...); the same type doesn't stack, different types do; dodge, circumstance and untyped stack. | Each bonus has a clear slot. | The "Christmas tree" and the "Big Six": a PC needs one item per type to keep up; building means hunting a new type; high-level fights start with rounds of buffs and a spreadsheet. A Paizo poster: too many stacking bonuses "can be a big hurt to game balance" [lead]. |
| **D&D 4e** [memory; leads] | Fewer types (armor, enhancement, feat, item, power, proficiency, racial, shield); the same type doesn't stack; untyped bonuses stack unless from the same power; penalties all add up. | Cleaner than 3.5. | Untyped bonuses became the optimizer's target (untyped attack feats; the Expertise feats were errata'd to a feat bonus so they would stop stacking) [lead, EN World]. An EN World poll: about 57% said 4e had too many situational modifiers; the slow part was deciding which applied this round, since most lasted one round [lead]. |
| **D&D 5e (2014, 2024)** [memory; leads] | No types. Effects with the same name don't stack: the most potent applies while the durations overlap. Different names add. Advantage never stacks. | Simple, almost no bookkeeping. The real ceiling is elsewhere: Concentration (one lasting spell a caster) and 3 attuned items. | Stacking by name invites the same effect under a new name: Bless + Guidance + Bardic Inspiration + Emboldening Bond all add (RPGBot: "d4 abuse") [lead]. "Most potent" is undefined; 2014's rule covered spells only, so two Paladins' auras were argued over [lead]. |
| **Pathfinder 2e** [memory; leads] | Three types (circumstance, status, item): the highest bonus and the worst penalty of each; no untyped bonuses; untyped penalties (multiple attacks, range) add up. A condition with a value: the highest applies, "although you might have to track both durations" [memory]. | The most praised: a hard ceiling, teamwork that matters, numbers that hold for 20 levels. Players: it stops "+80 to hit" [lead]. | Redundancy: a bard's Courageous Anthem "competes with Bless" (both status), so one is wasted [lead, Paizo]. Players must learn every bonus's type. |
| **13th Age** [lead, SRD summary] | Bonuses to a stat stack, with listed exceptions: magic item bonuses don't (best only), many condition penalties don't (worst only), nothing stacks with itself or with something of the same name; temporary hit points don't stack. | Short and readable; few lasting buffs exist, so it rarely matters. | It works because the game prints few bonuses, not because the rule bounds them. |
| **Draw Steel** [lead for edges; the rest memory] | Edges and banes: at most 2 a side, they cancel; a double edge is a tier up. Numeric bonuses add. Temporary Stamina doesn't stack. | The designers capped edges at 2 "to keep play quick" [lead]. Nobody counts past 2. | Numeric bonuses are kept rare by design only; the same discipline risk as 2d12. |
| **Lancer** [lead] | Accuracy and Difficulty cancel one for one; roll that many d6 and **keep the highest** (never more than ±6). Statuses are on or off. | Diminishing returns are built in: the third Accuracy adds little, so nothing needs a cap. | Almost no flat bonuses exist, so there is little to compare. |
| **Shadow of the Demon Lord** [lead] | Boons and banes cancel; roll d6s, keep the highest. | Same as Lancer: stacking is safe by arithmetic. | None found. |
| **DC20** [read earlier, `dc20.md`] | Advantage X: one more d20 an instance, keep the best; they cancel one for one. | Diminishing returns again. | Not searched. |

**The pattern.** Three ways bound stacking: **types or names** with a limit each (Pathfinder 2e; 2d12's named Boons), **diminishing dice** (Lancer, Demon Lord, DC20), and **a limit on holders** (5e's Concentration and attunement). Flat bonuses that add with no type, no cap and no holder limit are the one combination every game that tried it had to patch. 2d12's unnamed bonuses to a value are in that combination; its Boons are not.

## 3. Judging 2d12's rule

### 3.1 Where unnamed stacking can run away

**The numbers (Claude's arithmetic, Doubles ignored).** 2d12 + 2 against DC 13 succeeds 69% of the time. Each point is 6 to 8 points of chance near the middle: +1 is 75%, +2 is 81%, +4 is 90%; −2 is 54%, −4 is 38%.

- **Boons and Banes are safe.** At most 4 count: 69% to 90% at best, 38% at worst. Unnamed Boons "always add up", but the 4 cap ends it. This part holds against every future card.
- **Bonuses to a Defense are not.** Named ones stop at Field +2 and Support +2 (already the size of 4 Banes: 69% to 38%). Unnamed ones have no ceiling: a shield (+1), a spell (+1), a Talent stance (+1), a potion (+1), an ally's guarding Action (+1) is +5 with no rule broken. With "+1 AD ≈ −14% Health taken", three unnamed +1s are roughly −35 to −40% (each point is worth more as hits get rarer).
- **The channels multiply.** A cap exists per channel, not across them: 4 Banes on the attacker and +4 AD on the target is 2d12 − 2 against 17, a 15% chance. Pathfinder 2e has the same two-sided stacking, but its three types hold each side to about ±3 to ±5 over 20 levels.
- **Penalties on one target (the focus-fire case).** Four PCs each with a different "−1 AD" card make −4 AD on a boss: 69% becomes 90%, and Tier 3 (DC + 7) roughly doubles. Conditions don't pile up (same condition, highest value), which protects this well **as long as penalties are written as conditions** (Vulnerable, Slowed) and not as loose "−1 to X".
- **The long game.** Every class, Talent list, item list and spell list added later is a new source of different effects. The game at level 1 with four classes cannot show the problem; 4e and 5e looked fine at launch too. The risk grows with the number of cards printed, which is the measure that matters here.
- **Speed** stacks the same way (Bulky −1, a spell −1, difficult ground): on a small Speed, −3 is a lost turn. Slowed as a condition already covers most of it.

**How bad.** Not broken today, and never broken on rolls. On Defenses and Speed it is an open door that only card discipline keeps shut.

### 3.2 "Own durations, the highest applies": is the bookkeeping a known pain?

- **It is the standard rule and a small pain.** Pathfinder 2e writes it almost word for word (highest value, "you might have to track both durations") and 5e's "while the durations overlap" means the same [memory]. No complaint about it was found; the complaints are about how many effects there are, not about this rule.
- **It is rare at the table.** It needs the same effect twice, at different values, with the weaker one lasting longer. Most tables will meet it a few times a campaign.
- **In a VTT it is the easy version.** Each instance stays its own effect with its own clock; the sheet shows the highest. Foundry's Pathfinder 2e system does this (the lower instance stays on the token, marked as overridden) [memory]. The alternatives are worse to automate: "the newest replaces" loses a long buff to a short one; "durations add" invites refresh abuse.
- **The one real gap:** equal values. Two Slowed 1 with different clocks: nothing to choose, both run, the creature is Slowed 1 until the last ends. Say so in one clause.

### 3.3 Is +2 a name a sound cap?

- **Yes.** It sits between Pathfinder 2e (highest only: the second bard is wasted, the complaint above) and free adding. Two allies helping is rewarded; the third changes nothing. Draw Steel chose the same number for edges, for speed of play.
- **Scale check.** +2 on a Defense is about 14 points of hit chance; Field + Support together about 30. That is a strong but bounded team play, the size of the 4-Boon cap. A third name on the same value would start to be too much; three names is the right count (Pathfinder 2e also stopped at three).
- **Unstated:** whether the limit covers penalties ("up to −2 Pressure") and whether a named bonus and a named penalty of one name cancel before the limit, as Boons and Banes do.

### 3.4 Gaps and ambiguities

1. **"The effect of one card" from two creatures.** Two casters, one spell: the same effect, clear from "whatever gives them". Two allies with the same aura Feature: also the same card, so no stacking. The book should show this case, because the Support example beside it ("a second +1 Support bonus raises it to 3") reads as if two copies add. They add only when they come from **different** cards.
2. **Two different cards that both say "+1 AD".** Different effects: they add. This is the rule as written and it is the runaway door (5e's lesson: same effect, new name).
3. **Same card against unnamed Boons.** One card used twice gives 1 unnamed Boon each time: "the same effect doesn't stack" says 1; "Boons without a name always add up" says 2. Which rule wins is not written. (Suggested reading: the same-card rule first, then the Boon limits.)
4. **A card whose results differ in kind, not in value.** Tier 2 gives Slowed 1; Tier 3 gives Slowed 1 and Prone; or the same spell at two Stages. "Highest value" has no answer when the two aren't numbers on one scale. 5e's "most potent" is the same hole and is argued about [lead]. Suggested: compare each part on its own (each condition, each bonus).
5. **Wider and narrower subtypes.** Resistance Slash 2 with Resistance to all Physical 1: the same subtype or two effects? And a Resistance against a Weakness of the same subtype.
6. **Bonuses against conditions.** "−1 Speed" twice from two cards adds; Slowed 1 twice doesn't. Both are correct by the rule, but the same penalty behaves two ways depending on how the card was worded. A card-writing rule should say which form to use.
7. **Two of the same item** (two rings of the same kind): the same card, so one counts. Worth one example, since items are where 3.5 broke.
8. **Guard** keeps the higher value, with no "own duration" (a pool is replaced, not layered). Consistent with every game read (`escalation-and-guard.md`); no gap.

## 4. What the others suggest, in short

- The same-effect rule needs no change. It is the common rule, and its bookkeeping is the cheapest to automate.
- A bound on **different** effects is what separates the praised games from the patched ones. 2d12 has it on rolls and lacks it on values.
- "Simply add up" is safest when something else is scarce: holders (5e), printed bonuses (13th Age), or dice that fade (Lancer). 2d12 has none of the three on values, only the design rule.

## 5. Verdict: keep, with small changes

Options, smallest first. They can be combined; none is decided.

| Option | What it is | Trade-off |
|---|---|---|
| **A. Close the wording gaps** | One clause each for 3.4's items 1, 3, 4, 5 and the equal-values case; one example with two allies' same aura and one with two of the same item. | Only words. Needed whatever else is chosen. |
| **B. A total cap on bonuses to one value** | The mirror of the 4-Boon cap: "after the limits, at most +4 (or −4) to a value from bonuses and penalties counts" (items a class's base includes are not bonuses). | One more number to remember, and a fifth buff is wasted. In return: a hard ceiling that holds for every future card, one line to automate, and Lucas's "unnamed simply add up" stays true up to the cap. |
| **C. The naming rule covers values too (a card-writing rule, not a book rule)** | `book/rules-src/README.md` says it for Boons: what an effect gives several allies is Support, what it puts on enemies is Pressure, position is Field. Apply it to every bonus or penalty to a value. Unnamed stays for what a creature gives itself (gear, its own Features). | No new rule text; the +2 limits then catch party buffs and focus-fire debuffs. But every future card must be written right, and self-stacking from gear and Talents stays open (where 3.5 broke). |
| **D. Penalties are conditions (a card-writing rule)** | A lasting penalty on an enemy is always a condition with a value (Vulnerable, Slowed...), never a loose "−1 to X". | Free: the same-condition rule then bounds it. Needs a condition for each value worth lowering. |
| **E. Items don't stack on one value** | The 13th Age and Pathfinder 2e answer: of the items that raise one value, only the highest counts (a shield and armor are different values or are named in the Defense's formula). | Stops the Christmas tree before the item lists exist. It is a fourth "name" in practice, which Lucas wanted to avoid; C or B may make it unneeded. |
| **F. Leave the rule as it is** | Trust "+1, rarely +2, never per X". | Nothing to learn. But the rule limits a card, not a creature; 4e and 5e show the door opens later, book by book. |

**Claude's reading:** A is needed. Then B alone is the smallest change that makes the rule safe against the whole future game, and it matches a cap players already know (4 Boons). C and D cost nothing and should be card-writing rules either way. E only if B is refused.

## 6. Sources

None could be opened; all are leads from search summaries (see the top).

- Pathfinder 2e: Archives of Nethys, Player Core "Bonuses and Penalties" (https://2e.aonprd.com/Rules.aspx?ID=2143, blocked); Paizo threads "Small Bonuses: How to Manage them?" (https://paizo.com/threads/rzs43kwm), "Bonuses Built Into A Class Should Be Untyped" (https://paizo.com/threads/rzs43jzo), "Simplifying bonuses" (https://paizo.com/threads/rzs42cij), "Bane + Benediction, Bless + Malediction" (https://paizo.com/threads/rzs5fstl).
- Pathfinder 1e: "Guidance – Gibbering Mouth: Oh Tannenbaum" (https://knowdirectionpodcast.com/?p=1870); Paizo, "What are the big six?" (https://paizo.com/threads/rzs2lh5s), "The frakkin X-mas Tree Effect" (https://paizo.com/threads/rzs2l8jh).
- D&D 4e: EN World, "Feat bonuses stack?" (https://www.enworld.org/threads/feat-bonuses-stack.249971/page-3), "What if bonuses never stacked?" (https://www.enworld.org/goto/post?id=5658738), "4E Situational Modifiers: Too Many or Not Enough?" (https://www.enworld.org/goto/post?id=4999357), "Standardizing bonuses" (https://www.enworld.org/threads/standardizing-bonuses.252023/).
- D&D 5e: EN World, "Combining Magical Effects" (https://www.enworld.org/threads/combining-magical-effects.491333/latest), "Dungeon Master Guide errata clarification?" (https://www.enworld.org/threads/dungeon-master-guide-errata-clarification.474584/), "Modifiers, Bounded Accuracy, and Saving Throws" (https://www.enworld.org/threads/modifiers-bounded-accuracy-and-saving-throws.401853/); RPGBot, "d4 abuse" (https://rpgbot.net/dnd5/characters/multiclassing/d4-abuse/).
- 13th Age: Archmage Engine SRD v4.0, Combat Rules (https://pelgranepress.com/nas/content/live/pelgranepress/wp-content/uploads/2013/10/13th-Age-Archmage-Engine-v4.0_CombatRules.pdf).
- Draw Steel: Steel Compendium, "The Basics" and "Edge" (https://steelcompendium.io/v2/Read/heroes/the-basics/, https://steelcompendium.io/v2/Browse/rule/dice/edge/).
- Lancer: a rules mirror, "Accuracy and Difficulty" (https://lancer-rpg-operation-quiet-glass.vercel.app/mechanics/rolls/accuracy-and-difficulty/).
- Shadow of the Demon Lord: Wikipedia (https://en.wikipedia.org/wiki/Shadow_of_the_Demon_Lord).
- Not found: a designer's own statement on why Pathfinder 2e chose three types; any thread on tracking two durations of one condition; Foundry's handling beyond memory.
