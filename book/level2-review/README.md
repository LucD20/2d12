# The review of `pack-exploration` and `pack-zenith` (2026-12-30)

Nine reviewers read the 30 commits, each one batch; `pack-level2-review` holds the merge. The reports hold findings and fixes with their wording; the book's part is applied. Line numbers are those of the merge commit, `19bb8506`.

| Report | Batch |
|---|---|
| `1-core-rules.md` | Chapters 1 to 9: walls, objects, Cover, Phantom, Dismiss, Zenith |
| `2-magic-rules.md` | Chapter 10 and its records |
| `3-reworked-cards.md` | Existing spells and Talents that were rewritten |
| `4-new-spells-a.md` | New rank 1 spells, first half |
| `5-new-spells-b.md` | New rank 1 spells: Sustained, Overreach, Reactions |
| `6-combat-talents.md` | The level 2 Combat Talents |
| `7-classes.md` | Level 2 rows, hooks, Fundamentals, the removed Arts |
| `8-outside-combat.md` | Out-of-Combat Spells, Exploration |
| `9-foundry.md` | The red tests, what Foundry doesn't follow, the ordered work list |

- [x] Lucas's answers (2026-12-30, below; all decided: "Apply and start fixing")
- [x] The fixes in the book (2026-12-30; what stays open is in `book/rules-backlog.md`, LEVEL 2)
- [ ] Foundry and the tests green, then a version and `main`

## Lucas's answers (2026-12-30)

`why-gemini-changed-it.md` is his log of why each older card changed. The reports were written without it. Applied to the book on 2026-12-30; the log is in `book/rules-backlog.md`.

| # | About | Lucas | Now |
|---|---|---|---|
| 1 | Weaponmaster, level 2 | "I didnt understand this one." | Proposed: keep all of it. 3 picks of 4 gives 4 builds, of 6 gives 20 |
| 2 | Prepare, Site Turns | "It isnt free, it uses your 1AP still for the first round. Lets side line Site turns a bit then, but save it in text." | Decided. The chapter says "without spending AP": fix it |
| 3 | Spell Snag | "Keep it, counterspell will be a general one, while we will have a specific counterspell per 'path'", and a more astral name | Decided; the name is open |
| 4 | Crooked Step | "Why? Is it too weak?" | Proposed: 1d10! |
| 5 | Cinder Stride | "Keep on Alteration, we can create another for Kaela." | Decided: a new Fire, Evocation spell |
| 6 | Bear the Blow, Stone Blood | "No, because we dont want 'fake passives'. If Bear the Blow is too weak, we bump it up." | Both 1R, decided. Proposed: Bear the Blow gives 3 Guard |
| 7 | Lingering's Surge | "Ok." (Heartfire 1, Blood Bloom 2, Burning Ground 2) | Claude's pick was wrong on Blood Bloom: proposed 1 |
| 8 | Skill Talents and martial Surge at level 2 | "Ok." | Decided: both allowed; amend T18 |
| 9 | Elemental Blast (Earth), Thrill of the Kill, Opportunity Attack | "Leave them as is. Do you think they got overly nerfed?" | The last two: no, keep. Elemental Blast: proposed without [Ranged] |
| 10 | The 21 new spells in Foundry | "We will build them as soon as we are done here so no need." | Decided: not hidden |

The numbers behind the proposals:
- **Crooked Step:** at +2 against a +1 Save, 1d6! is worth 3.3 to 4.5 a cast (the old 1 AP: 2.5 to 3.3), 1d10! 5.0 to 6.7; Grave Toll, also 2 AP, 6.2. Prone is taken as about 7 (Prone 4, the lost movement 3: an estimate), so 2d6! would make Prone the usual choice.
- **Bear the Blow:** 163 hits on PCs in the logs, median 8. 1 Guard prevents 1 for an AP worth about 3; 3 Guard prevents 2.6 on average, 3 on any hit of 5 or more.
- **Thrill of the Kill:** in the logs' 12 fights with Sylwen the old text fires in 12, the new in 11, once two rounds later. For every PC, 101 of 140 falls still count.
- **Opportunity Attack:** without [Mod], a Longsword deals 9.7 and a Dirk 6.0. Take the Opening, a class Reaction, deals 9.4 and 5.6.
- **Elemental Blast (Earth):** 5.9 open, 3.9 when Doomed by [Ranged] while Engaged; Fire's deals 4.0 there and reaches 12 squares. The log says it lacked [Ranged] "unlike melee Earth Uppercut", but Earth Uppercut has neither trait, and the draft wrote "no `[Ranged]`" on purpose.
- **Lingering 1d4** is worth about 4.1. Blood Bloom on two creatures: 0.347 × 4.1 × 2 = 2.8 for its stretch; Fire Bolt's 1 Surge gives 2.4.

## Backdraft (a draft for Kaela, not in the book)

*You clap the fire down in front of you and let it throw you clear.*

**Backdraft** · Fire 1 • Evocation 1 · Round · 2 AP · [Power, Save, Area, Spell] · Cone 2 · Target: all creatures in the Area
- **Save:** Instinct
- **Tier 1:** [V] 2d4! Fi. **Tier 2:** [V] 1d6! Fi. **Tier 3:** [V] 2 Fi.
- **Effect:** You can Evade 1, ending farther from the Area.
- **Overcast:** Safe. **+1 Surge:** the Evade is up to 2 squares.

Why: Fire and Evocation have a bolt and a zone, and nothing for an enemy who reaches her. Worth 0.347 × 6 + 0.420 × 4 + 0.233 × 2 = 4.2 a creature, and the Evade 1 is 1 AP (about 3): 7.2 on one creature, 11.5 on two. Blood Bloom, at 8 squares and with a larger area, deals 5.3 a creature.
