# 7. The classes: level 2 rows, hooks, Fundamentals, the removed Arts

Judged at HEAD (19bb8506). Chances: computed with 2d12, exploding 12s and Doubles.

## 1. Verdict

| Item | Verdict |
|---|---|
| Kindled Wrath, Swing and a Miss | Keep (both decided; words unchanged) |
| Thrill of the Kill | Ask Lucas (a decided card was narrowed) |
| Unchecked Power | Fix (small): timing |
| Elemental Surge | Fix (small): "affects", a switch bought for 1 AP, the name |
| Coven's Due | Fix (small): too wide, hard to track |
| Battle Rhythm | Ask Lucas (Weaponmaster "stays as is") |
| Cutting Feint | Fix (duration), then Ask Lucas |
| Iron Grit | Rework (no use without a Lingering), then Ask Lucas |
| The level 2 rows | Ask Lucas (they collide with T18) and Fix |
| The six Arts' removal | Keep; four leftovers |
| `level2-pacing.md` | Keep (research) |

## 2. Findings, worst first

**1. Wrong: Chapter 2 has no rule for the hooks.** `02-turns.md`, "Escalation", lists Start, Rounds, Critical, At most 6. Its tip calls the GM's valve "the only raise outside the rules above": seven cards now contradict it. The hook rule was cut on 2026-12-23 (37ea5b26) and not put back, with what a hook does at Escalation 6. Restore:
> - **Your class's hook:** at level 2 your class gives you one more event that, once an encounter, increases your Escalation by 1.

In "At most 6": "A Critical **or a hook** that happens while your Escalation is already 6 does nothing, and it isn't used up for the encounter." Glossary too.

**2. Wrong: the rows break the Talent schedule.** `05-characters.md:57`: "**Skill Talents** ... at odd levels and **Talents** at even levels", one slot a level. Glossary: "A Talent of the odd levels". T18 (Lucas, 2026-12-03): "the levels between give one pick each (a Skill Talent on odd levels, a Talent on even)". The Paladin, Archer and Scoundrel now get a Skill Talent at level 2.

**3. Breaks play: choices with nothing to choose.** Only four Skill Talents exist.
- **Paladin, "a Religion Skill Talent":** only Sworn Before the Gods has Religion. The pregenerated Aveline already has it at level 1 (`content.mjs:1070`), so her level 2 choice is empty.
- **Archer, "Survival or Awareness":** two with Survival, none with Awareness. Sylwen already has one.
- **Single Gate Kineticist:** each Path has one Out-of-Combat Spell, so there is one option. Dual Gate and the Sorcerer have two, the Witch three.

Fix until more are written: "Choose one Skill Talent (Religion if you can)", the same for the Archer, and a [!tbd] for the Kineticist.

**4. Wrong: the hook is not worth the same to each class.** What +1 Escalation gives at level 2:

| Class | Its own cards that read Escalation | Gain |
|---|---|---|
| Paladin | Smite dice | +1 die: 4.0, or 5.0 against Profane; 0 once at 4 dice |
| Archer | Steady Draw's 2dE | about +2, once |
| Sorcerer, Witch, Kineticist | none | +1 Surge |
| Scoundrel, Weaponmaster | **none** | +1 Surge, useful only with a Talent that costs Surge |

Everyone gains the Surge (`10-magic.md:85`). A Scoundrel or Weaponmaster whose Talent costs none (Footwork Lure, Goading Mark) gets nothing from the hook. A caster whose ranks are all still 1 can't Overcast either: a stretch needs a spare rank.

**5. Unclear: Cutting Feint's Bane never ends.** `fighter.json`: "the target also takes 1 Bane (Pressure) on their next [Strike] Action against you". It has no duration, against the charter's rule 12. Fix: "...on their next [Strike] Action against you **(1 round)**."

Strength: Signature +2 for Mind +0 lifts Feint's success against DC 12 from 65% to 78%.

**6. Wrong: Iron Grit is a dead choice in many fights.** It works only on Shake Off, which needs a creature with Lingering. Its sibling Second Wind gives 3 Guard on any Steel Yourself. Smallest fix: "When you use [[Shake Off]], **[[Break Free]] or [[Stand]]**, you gain 2 Guard; Shake Off's Save also gains 1 Boon." (Not priced.)

**7. Unclear: three hooks have no clear moment.**
- **Unchecked Power:** "when you Overcast or Overreach a spell". If it fires at the choice, the Surge gained pays for the stretch just bought, and the Overcast limit (Escalation minus 1) rises in mid-cast. Fix: "Once an encounter, **after you resolve** a spell you Overcast or Overreached, or a [Spell] Action that damaged 2 or more enemies, your Escalation increases by 1."
- **Elemental Surge:** "affects 2 or more enemies" has no meaning in the rules. Dual Gate can also buy the raise for 1 AP by switching; Single Gate can't. Fix: "**after** one of your [Kineticist] Actions or a spell of your active Gate's Path **damages, moves or gives a condition to** 2 or more enemies, or the first time you switch...". The name says Surge and the card says Escalation; rename it (**Gates Thrown Wide**).
- **Coven's Due:** "on any roll or Save while suffering from a condition or ongoing effect from one of your [Witch] Actions". The table must watch every enemy roll and remember who caused each condition. It is also near certain: at 35% a roll (+1 against DC 13), a Save and four rolls come to about 88%. Fix: keep only "when an enemy gets a Tier 1 on a Save against one of your [Witch] Actions".

**8. Wrong: Thrill of the Kill's Foundry data contradicts the card.** It still reads `self:damaged:target` (the whole encounter); the note says "(by hand: narrow...)" while the rating stays Gold. Foundry will raise Escalation when the book says no.

**9. Wrong: Foundry gives none of this.** Every class's level 2 is empty (`content.mjs:511`, and t626 asserts it). The Weaponmaster's Fundamentals list has four (`party1-playtest.mjs:641`). Battle Rhythm, Cutting Feint, Iron Grit, Elemental Surge and Coven's Due have no item; Unchecked Power is an item with no rules. No open line in `foundry-backlog.md` says so. The rows, hooks and Fundamentals are also missing from `rules-backlog.md`.

**10. Unclear: does the level 2 spell count toward spells known?** `10-magic.md:47`: "You know one spell for each rank you have"; only spells given "by name" are exempt. Add: "Out-of-Combat Spells don't count toward this number."

**11. Polish: what the removed Arts left behind.**
- `book/ruler/check/bookcards.py:844` tests Trick Shots: its self-test now fails with "no live card 'Trick Shots'". Delete the line. `check/cards.json:60` still lists the Arts.
- `automation-ratings.md:59` still points to them in `foundry/deprecated/`.
- `rules-src/set-aside/class-levels-above-1.md` still holds the level 2 sections, now in two places.

**The rest is clean:** no chapter, stage0 card, pack source or pregenerated character uses an Art; no class has an empty Art choice. The archive matches the old cards.

**The large diffs, card by card:** `paladin.json` lost its three Arts, nothing else. `archer.json` lost its three; the only other change is Thrill of the Kill (text and automation note). The rest is formatting.

**12. Outside my commits: Elemental Blast (Earth) gained [Ranged]** (6ebb1fa4). The page calls it a "close-range" strike (3 squares); it is now Doomed while Engaged.

**The rows compared.** Each is hook + Combat Talent + one extra. The new choice in play comes only from the Talent; the hooks are passive. The Weaponmaster's extra is combat power, the others' are for outside a fight.

**Good, keep:** the extras fit each class; nothing takes level 3's or 4's place.

## 3. Questions for Lucas

**1. The Weaponmaster: does "Stay as is" (2026-12-30) cancel this?** Written 2026-12-29, it changes:
- Level 1: Fundamentals are chosen from **six**, not four (Cutting Feint, Iron Grit new).
- Level 2: Battle Rhythm, a Combat Talent and a third Fundamental. The set-aside level 2 was **Combat Hallmark** and a Talent; no reason is written for dropping it.

*Recommendation:* read "as is" as level 1: take the two new Fundamentals out for now, and the third pick with them (3 of 4 is hardly a choice). Keep a level 2 row; choose between Battle Rhythm and Combat Hallmark.

**2. A Skill Talent at level 2, against T18?** *Recommendation:* yes, as a class extra, and reword Chapter 5: "Your class can give you one more at another level."

**3. Should the Scoundrel and Weaponmaster have a card that reads Escalation?** *Recommendation:* yes, one line each before level 2 is played.

**4. Thrill of the Kill:** you decided "an enemy you have damaged goes Down" (2026-11-16). The new text needs the damage since your last turn began. *Recommendation:* the old text. It rewards spreading hits, its reason then, and Foundry already does it.

## 4. Unsure

- Whether Lucas asked for the narrower Thrill of the Kill: no record found.
- Whether Channel Elements at 0 AP can switch Gates at the start of a fight opened in the scene before. If so, the hook is free.

## 5. Not checked

Combat Talents and Out-of-Combat Spells themselves; the spell changes in the class files; the test suite; Foundry itself.
