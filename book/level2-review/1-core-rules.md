# Batch 1: Core rules, Chapters 1 to 9 (03 = `book/rules-src/03-movement.md`, and so on)

## 1. Verdict

- **Keep:** Zenith; [Save] and area as a secondary effect; Line of Effect to a square; stationary Emanation; Illusion; Spellweave; Split; Unfailing; Visual; Dismiss; Unbound (no card has it); Chapter 5's boxes; Surge and Draining glossary; both wall diagrams (their numbers match the rules).
- **Fix:** Linked Actions and "moved"; Replacing an area (breaks cards); Cover levels (backwards); Walls; Crashing through; Wall X area; Objects.
- **Ask Lucas:** Phantom at the end of an encounter; the Environment name; object Thresholds.

## 2. Findings, worst first

**1. Breaks play. An Action that makes two areas at once deletes its own first one.** 03:491: "When you create an area of terrain or a placed effect with an Action and you already have an active one from that same Action, your earlier one ends". 03:361 repeats it for Walls. Read literally:
- Fault Line's 3 AP Version plus Overcast raises two Stone Slabs; the second ends the first.
- Stonebind Grit's +1 Surge makes two Difficult squares; one ends.

Fix, 03:491: "**Replacing an area.** When you use an Action again and it creates an area of terrain or a placed effect, the ones an **earlier use** of that Action created end, unless the Action says it is **Persistent**. Everything one use creates stays together. An [[Unbound]] Action can't be used again while its effect is active." Fix, 03:361: "using the same Action again ends your earlier wall".

**2. Wrong. Lowering Cover raises it.** 03:476: "Lowering Cover by 1 level steps it down one row on the table". In the table, one row down from Medium is High. Fix: "Lowering Cover by 1 level moves it one step toward None (High becomes Medium, Medium becomes Low), and never lowers **Total** cover unless the effect says so."

**3. Wrong. Phantom can't end a fight.** 04:46: Phantom left "is removed when the encounter ends", which ends Down; 04:58: they then "wake up at once". If the last bandit is Unconscious only because of Phantom damage, the fight ends and they are back up. See question 1.

**4. Wrong. A Low wall gives two different covers to a Large creature.** 03:365 gives "**Medium cover** across it", with side-view exceptions only "for Prone or elevated creatures". But 03:457 and 03:475 use a larger target's least-covered square, and a Large creature's upper squares stand clear of a half-square wall: no Cover. It also "doesn't block Line of Effect", but 03:475 gives a Prone creature behind a low object four blocked corners, which is Total cover and no Line of Effect. Fix: "it gives **Medium cover** to a standing creature one square tall behind it; for a larger, Prone or elevated creature, check [[Cover|side-view Cover]] (a Prone one can have Total cover, and then no Line of Effect). It doesn't block Sight otherwise."

**5. Unclear. Crashing through (03:375 to 377) leaves four cases open.**
- *Squares spent:* "those squares are spent" can mean all the unused ones; the diagram spends the fewest needed (3 of 5).
- *Large, one of two wall squares broken:* it is still blocked, but "keeps moving".
- *Huge:* only "a second wall square" can break; it can face three.
- *A diagonal stopped by a wall's solid corner:* does that square break?

Fix, from the second sentence on: "Spend the fewest unused squares whose damage reaches the Threshold (3 squares, 6 damage, for Threshold 5): the wall square breaks and the creature takes that damage. If several wall squares are in its way, corners included, the origin chooses the order and spends squares on each. The creature moves on, with the squares left, only when nothing blocks its next step. Otherwise it stops, and the squares left are an ordinary Collision."

**6. Wrong. `[Wall: Passable]` "when it can't be broken by damage" (03:359).** Passable means you can walk through it (03:367). A solid wall that can't be broken has no notation. Fix: "or **[Wall: Passable]** for one that doesn't block movement. A solid wall that can't be broken writes **Unbreakable** in place of the Break."

**7. Wrong. Two answers on repeated hits.** 03:372: less than the Threshold "does nothing and doesn't add up"; 03:355: the GM "can lower its Threshold by 1 each time". A created Wall is an Object, so both apply. Fix, 03:355: "Outside an encounter, the GM can let repeated blows break an object." Cut the old sentence there and in 09:172.

**8. Unclear. Nothing says which Actions can target a wall.** 03:371 covers [Area] Actions, but a [Strike] is "aimed at a creature" and most cards target "One creature". Fix, 03:371: "An Action that deals damage and targets a creature can target one wall square instead. Only its damage applies."

**9. Unclear. Clearing a square (03:372) is "an Action" with no name, traits or Frequency.** Fix: **Clear a Wall** (At-will, no traits), with a card in Chapter 6.

**10. Wrong. The Wall area isn't in the general area rules.** 03:487 still says "Every area except a [[Trail]] spreads from a **Point of Origin**", but 03:575 says a Wall has none. Fix, 03:487: "Every area except a [[Trail]] or a [[Wall]]". Add to 03:575: "[[Line of Effect]] and [[Cover]] don't apply to the creatures in a Passable wall." Also give Passable walls a default height; only Veil Wall prints one.

**11. Wrong. A Wall 7 seals a creature in.** 03:575 forbids a closed loop, but seven squares around a Medium creature with one corner square left open is a legal chain. The open corner is no exit, because both neighbors are solid corners (03:143, Corners). Fix: "can't form a 2 × 2 block, branch, or enclose a creature (leave it at least one legal step out)".

**12. Unclear. Linked Actions and moving (03:139).** "An Action and its Linked Actions count as one Action for whether you moved or left your square" doesn't say whether an Action's own movement breaks its own Requirement ("You haven't left your square this turn"). Fix, if this is the intent: "A Requirement such as 'you haven't moved' is checked once, when you use the Action; the movement of its own Linked Actions doesn't break it."

**13. Wrong. "Darkness" as an Environment Bane.** 09:94 says "such as wind or darkness". Darkness makes a target Hidden (Doomed), and Dim light gives 1 Bane (Field) (Ch. 3, Senses). Chapter 1's table lists only weather, wind and terrain. Fix: "such as high winds or heavy rain".

**14. Unclear. Small gaps in Walls.**
- 03:366: a created wall "doesn't block Hearing"; 03:652: a wall 1 square thick usually does. Repeat the exception at 03:652.
- "opaque unless **Clear**" (03:366): Clear is already a perception level. Use "See-through".
- Defense 10 "for a mundane or unowned wall" (03:371), but the box at 03:460 says mundane objects aren't written. Cut "mundane or".
- Standing on a Full wall is implied but never allowed, and its breaking under you needs Falling. Add it to the Falling box.

**15. Polish. Missing entries and records.**
- **Persistent** is a rule word with no glossary entry, and no card uses it. No card uses [Unbound] either. Lucas, 2026-12-23 (`.claude/rules/book.md`): the Core chapters describe nothing the game doesn't use now.
- `rules-src/README.md:62` still lists only Field, Pressure and Support.
- I found no `rules-backlog.md` or `decided.md` entry for Phantom, Environment, Cover levels, Replacing an area, Spellweave or secondary areas.

**Good, and should stay:** Threshold with an AP way out, so nobody is stuck without damage; breaking one square at a time; half the Wall within Distance; Split's "is an Action of that mode for every rule".

## 3. Questions for Lucas

1. **Does someone knocked out by Phantom wake when the fight ends?** Recommendation: no. Add to 04:46: "A creature that is Down when the encounter ends stays Unconscious, and wakes as any Down creature does."
2. **Is Environment its own name, with its own limit of 2?** Field 2 + Environment 2 reaches the cap of 4 Banes, and it collides with README:62 (2026-11-08): "a Bane an effect puts on enemies is **Pressure**". Wind Ward is such an effect. Recommendation: keep Environment for weather and ground the GM sets, and make Wind Ward's Bane Pressure.
3. **Object Thresholds.** Your 2026-11-09 candidate (`rules-backlog.md:1083`) had Break 5 / 10 / 20 / 40 by material; the new Objects section has none, not even for a door. Recommendation: add that table.
4. **Is a breakable wall meant to be a weaker anvil?** Pushed 5 into a stone wall deals 10; into a Threshold 5 wall it deals 6, then the creature moves 2. Recommendation: yes.

## 4. Unsure

- Whether a dead body stops a solid wall from rising (03:361, "no creature or object").
- A Critical against your own wall seems to raise Escalation (Ch. 2), once an encounter.

## 5. Not checked

Chapter 10; prices; Foundry; the Exploration and Site Clock entries. I read the diagram code but didn't render it, and didn't run the book build.
