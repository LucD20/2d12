# The words of the rule sentences: two lists for Lucas (question 25 of the Effects review)

Written on 2026-12-26, pack 3. **Applied in v0.1.12.** Lucas, on the first question: "They yes, the book says so. If we have used It, it needs to change"; on the second: "Yes". These are the sentences Foundry writes by itself from a rule (the hover card, the Effect editor). The text on the cards, which you wrote, stays as it is.

## List 1: who the sentence is about

The 181 rules on shipped cards call the same creature by three names, sometimes in one Effect.

| How | Rules | Example |
|---|---|---|
| they, their | 76, and most of the 13 that mix words | Prone: "**They** can't use [Move] Actions or Evade" |
| it, its | about 20 of the 41 with an "it" (in the others "it" is a weapon, an Action or the Effect) | Lingering: "At the end of each of **its** turns: takes 1 damage" |
| nobody | 51, about 30 of them about a creature | Blinded: "**Can't** see" |

**Proposal: the creature is always "they".** "It" is left for the Effect, an Action or a weapon ("times its value"). A sentence starts with who it is about, unless it starts with a number they have ("Every Speed becomes 0", "Increase Steadiness by 2").

| Card | Now | Would say |
|---|---|---|
| Light Step | Ignores Difficult Terrain; Its movement doesn't trigger enemies' Reactions. | They ignore Difficult Terrain, and their movement doesn't trigger enemies' Reactions. |
| Never the Same Way Twice | Its Actions don't trigger enemies' Reactions. | Their Actions don't trigger enemies' Reactions. |
| Drifting | Can move through other creatures' spaces without Collision; Moving through creatures' spaces is not Difficult Terrain. | They can move through other creatures' spaces without Collision, and those spaces aren't Difficult Terrain for them. |
| Blinded | Can't see (all creatures are Unsensed by sight). | They can't see (all creatures are Unsensed by sight). |
| Deafened | Can't hear (its Hearing perceives nothing). | They can't hear (their Hearing perceives nothing). |
| Half-Blinded | All creatures are at least Obscured to its sight. | All creatures are at least Obscured to their sight. |
| Feinted (Critical) | Can't use Reactions triggered by Kaela. | They can't use Reactions triggered by Kaela. |
| Grabbed, Imperiled, Squeezing, Afterglow | Is Vulnerable 1. | They are Vulnerable 1. |
| Anointed in Ash, Brigandine, Lamellar | Has Weak 3 Fire. / Has Resist 1 Pierce. | They have Weak 3 Fire. / They have Resist 1 Pierce. |
| Anointed in Ash | When it takes Fire damage: it gains Ash Catches. | When they take Fire damage: they gain Ash Catches. |
| Lingering, Ash Catches | At the end of each of its turns: takes 1 damage. | At the end of each of their turns: they take 1 damage. |
| Cinder Mantle | Grants Guard equal to 2 + the origin's Power Modifier. | They gain Guard equal to 2 + the origin's Power Modifier. |
| Afterglow | Sheds Bright light in a 2 Emanation and Dim light 2 squares further. | They shed Bright light in a 2 Emanation and Dim light 2 squares further. |
| Stone-Sense | Has Lesser Tremorsense (4 sq.) | They have Lesser Tremorsense (4 sq.) |
| Natural Armor | Counts as wearing Mail. | They count as wearing Mail. |
| Single Gate | Counts as 1 rank higher in Earth for Overcast | They count as 1 rank higher in Earth for Overcast |
| Quickened | Starts each turn with +1 AP (times its value) (changes Max AP). | They start each turn with 1 more AP (times its value; this changes Max AP). |
| Slowed | Regains -1 AP (times its value) at the end of its turn (changes Max AP); ends after it spends AP. | They regain 1 less AP at the end of their turn (times its value; this changes Max AP). It ends after they spend AP. |
| Dazed | Loses its value in AP immediately (any remainder reduces its next turn's AP); then it ends. | They lose its value in AP at once (what is left over comes off their next turn's AP). Then it ends. |
| Daunted | Their Rolls: 1 Bane, while they see its origin. | Their Rolls: 1 Bane, while they see the origin. |
| Kindled Wrath, Swing and a Miss, Thrill of the Kill | once an encounter, its Escalation rises by 1 | once an encounter, their Escalation rises by 1 |
| Fireblood, Follow-Through, Quick Study, Judge, Channel Elements | it gains Fireblood / it can use Judge for 0 AP | they gain Fireblood / they can use Judge for 0 AP |
| Brutish Grip, Maximilian Harness | Its weapons gain the property Shove. / Its Fists gain… | Their weapons gain the property Shove. / Their Fists gain… |

Seven sentences read badly whoever they are about:

| Card | Now | Would say |
|---|---|---|
| Hammer Then Beak, Slip Away | Can use Interact once for 0 AP (waits on HUD). | They can use Interact once for 0 AP. |
| Mind Needle (Exposed) | Rolls against them made by any creature but Tirza ignore one level of their Cover, made by an enemy. | Rolls against them made by their enemies, except Tirza, ignore one level of their Cover. |
| Quick Study (Lowest Defense) | The Action rolls against the creature it is aimed at's lowest Defense instead of its own. | Their Action rolls against the lowest Defense of the creature it is aimed at. |
| Gate Spells, Living Stone, Elemental Blast | while they don't have Living Stone Earth Gate | while they don't have Living Stone (Earth Gate) |
| Gang Up | Their Rolls: flank a creature with any ally who threatens it, wherever the ally stands (you must threaten it too). | They flank a creature with any ally who threatens it, wherever the ally stands (they must threaten it too). |
| Exhausted | Lowers Resolve by 4 times its value (ignoring the 1/3 floor and Rally baseline); at 0 Resolve, triggers the 12-hour Mind Save and Sleep loop. | Their Resolve is 4 lower (times its value), even below the floor of a third; their Rally Points don't change. At 0 Resolve they make a Mind Save, and again every 12 hours, or fall asleep. |
| Hindered | Every Speed becomes floor(speed÷2), while it has no value. | Every Speed is halved (rounded down), while it has no value. |

## List 2: what a sentence leaves out

**No shipped card needs a last sentence.** Since v0.1.3 a term that a rule's words don't say is added at the end of that sentence ("+2 bonus to every Speed, not with a [Spell] Action"). To check it, each kind of rule on a shipped card was given every "only when" the check accepts there: 4,356 pairs. Two leave it unsaid:

| Rule | What isn't said | Proposal |
|---|---|---|
| A higher rank for Overcast (Single Gate) | "only with a [Spell] Action" | Nothing: only spells can be Overcast. |
| A rule written on an Action, asking for another Action by name (on Gap Thrust: "only with Assess") | the other Action's name | The editor warns that it never works there: such a rule is read only for its own Action. |

## The question

1. The creature is always "they", with the sentences of the first two tables: yes, or which ones not?
2. The warning of List 2: yes or no?
