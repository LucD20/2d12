# Cones on a square grid

**Written (2026-12-23):** the rules are in the book, Chapter 3 (`rules-src/03-movement.md`, Cone; Over heads and under feet). This file is how they were found.

**Date:** 2026-11-18. **Asked by Lucas** (with a picture of four cones in Foundry, saved as `raw/2026-11-18-cones-lucas.png`): "We haven't done Cones yet. Cone is simple, see image for how cones should be. [...] No need to write it fully with all the caveats right now, but for reference, these are the only valid placements: in front of you or on a corner. You can't place them in an intersection and straight forward to 'occupy more squares'. Make a quick research about cone areas."

**What was read.** Quick, as asked. **[checked, through a summarizing reader]** Pathfinder 2e's Area rules (Roll20's copy of Player Core). **[lead]** search summaries of forum threads on D&D 5e's and Pathfinder's cones (EN World, D&D Beyond, Paizo), RPGBot's guide to 5e's areas, a MapTool pull request. **Computed by Claude:** a rule that reproduces Lucas's four shapes square for square.

**Other games' rules, never 2d12's. Lucas's picture is his decision on the shape; the wording is not written.**

---

## 1. Lucas's four cones (read off the picture; rows counted from the caster outward)

| Cone | Placement | Squares in each row | Total |
|---|---|---|---|
| Cone 5 | in front of you | 1, 3, 5, 7, 3 | 19 |
| Cone 5 | on a corner | 5, 4, 4, 3, 1 | 17 |
| Cone 3 | in front of you | 1, 3, 3 | 7 |
| Cone 3 | on a corner | 3, 2, 1 | 6 |

- **In front of you:** the cone starts with the one square that shares an edge with yours and widens by one square on each side every row, until the far rows are cut by the distance.
- **On a corner:** the cone starts with the square that touches your corner and fills that diagonal quarter, a staircase.
- **Only these two.** No cone starting from a grid intersection and aimed straight, which would cover more squares.

## 2. One rule gives all four shapes

**A Cone N is every square within N squares of you, counted the way the book counts distance (every second diagonal counts 2), that lies in one quarter around you:**
- **in front:** the squares that are further forward than they are to the side;
- **on a corner:** the squares that are both forward and to one side (strictly inside one diagonal quarter).

Checked by computation against the picture: in front gives rows 1, 3, 5, 7, 3 for a Cone 5 and 1, 3, 3 for a Cone 3; on a corner gives 5, 4, 4, 3, 1 and 3, 2, 1. **All four match exactly.** So a cone needs no template of its own: it is "an Emanation's reach, one quarter of it", and its far edge is rounded for the same reason an Emanation's is.

There are eight cones around a creature: four in front (one for each side of its square) and four on the corners.

## 3. Takeaways from other games

1. **Pathfinder 2e has the same idea in one paragraph** [checked]: "A cone shoots out from you in a quarter circle on the grid"; "the first square of that cone must share an edge with your space if you're aiming orthogonally, or it must touch a corner of your space if you're aiming diagonally"; "You can't aim a cone so that it overlaps your space"; for a Large creature "the first square can run along the edge of any square of your space". Lucas's two placements are these two.
2. **Even so, players argue about it** [lead]: Paizo forum threads call the orthogonal cone "very sloppily explained", and report printed templates and virtual tabletops disagreeing on a 15-foot cone. Pathfinder shows the shapes in diagrams; the text alone wasn't enough.
3. **D&D 5e's cone is the cautionary tale** [lead]: its width equals its length (a triangle, not a quarter circle), its rules for a grid cover circles and "remain silent for cones", and tables argue whether a square the cone only clips is hit. Tools settle it by computing whether more than half a square is covered.
4. **The two inclusion tests** found: "more than half the square" (5e's circle rule, the tools) and "the square's center is inside" (a Pathfinder argument). Lucas's shapes need neither: counting distance in squares decides every square with no geometry.

## 4. How it applies to 2d12

- Chapter 3 says "Cones are not written yet"; its Push and Pull already use a 45° cone of directions, so the word needs care: a **Cone** (an Area) and "the cone" of a Push are two things.
- The rule in section 2 uses only the book's own distance count, so it can't produce a clipped-square argument.
- **Diagrams will matter more than the sentence** (takeaway 2): the four shapes of the picture, as `diagrams.py` figures.
- **Still to write when it is done fully** (Lucas: not now): the Point of Origin (the caster's square, as for a Line); larger creatures (Pathfinder: any edge square of the space); Line of Effect and Cover from the caster's square; that the caster is not in it; whether a Cone can be placed at a Distance or always starts from you.
- For magic: a Cone is the natural Area of a [Melee, Spell] such as Burning Hands, and its small sizes (6 or 7 squares at Cone 3) sit between "two creatures" and a Burst.

## 5. Sources

- Lucas's picture: `raw/2026-11-18-cones-lucas.png`.
- Pathfinder 2e, Areas (Roll20's compendium copy of Player Core) [checked, summarized]: https://roll20.net/compendium/pf2/Rules:Area
- [lead] Paizo forums: https://paizo.com/threads/rzs435tr , https://paizo.com/threads/rzs2p5kv , https://paizo.com/threads/rzs2r4uc
- [lead] D&D 5e: https://rpgbot.net/new-guide-to-dnd-5es-area-of-effect-rules/ , https://www.dndbeyond.com/forums/dungeons-dragons-discussion/rules-game-mechanics/43382-cone-spells-area-of-effect , https://www.enworld.org/threads/5e-cone-radius-question.474631

---

# Second pass, 2026-12-23: placement, larger creatures, height, and squares instead of cones

**Asked by Lucas**, with two pictures: his own in Foundry (`raw/2026-12-23-cones-lucas-placements.png`) and Pathfinder 2e's cone templates (not saved here: they are Paizo's). "It needs to cover: straight placement, corner placement, placement above, if you can place on a corner and 'aim it down', large creatures etc." He dislikes Pathfinder's cone "being placed in the middle, making the start square 2squares". "4e and draw steel simply do squares as cones". Then: **"Don't allow the slid corner, start the research"** (decided).

**What was read.** [read] D&D 4e Core and DC20 0.10.5 (Lucas's copies), Pathfinder 2e's Cone and Area rules (Archives of Nethys), Draw Steel's area rules (Steel Compendium), Lancer's patterns (a fan-hosted copy). [checked] Nine EN World and D&D Beyond pages, the first page only of the long 4e threads. [lead] Every Paizo thread: the site refuses automated reading, so those are search summaries. **Computed by Claude:** every count of squares below.

## 6. Placement

| Cone 3 | Squares | Of them next to you |
|---|---|---|
| In front | 7 | 1 |
| On a corner | 6 | 1 |
| Corner, slid one square so it starts beside you (refused) | 6 | 2 |
| In the middle, starting 2 wide (refused) | 10 | 2 |

- **One sentence refuses both:** exactly one square of a Cone is next to you. Checked for creatures 1, 2 and 3 squares wide, Cone 3 and Cone 5: in front from any square of a side, and on a corner from the corner square, always give 1; a corner Cone started anywhere else along the side gives 2 or 3.
- **Pathfinder 2e's text leaves the slid corner open** [read]: a diagonal cone's first square "must touch a corner of your space", and the square beside you does touch one. One of its 15-foot diagonal pictures is placed that way.
- **Its 30 and 60-foot orthogonal cones start 2 wide** (the picture), though its text speaks of one "first square". Lancer says it outright [read]: "The cone begins at one space wide."
- A D&D Beyond thread argues over the squares of even width [checked]: a 5e cone 2 wide has to lean left or right, and posters disagree on who picks. Lucas's shapes are always odd in front, so this never comes up.

## 7. Larger creatures

- **Pathfinder 2e** [read]: "If you're Large or larger, the first square can run along the edge of any square of your space", and the cone can't overlap your space. **4e** [read]: a blast is adjacent to its origin square, one square of your space that you choose. **Lancer, DC20, Draw Steel**: nothing found on it.
- In 4e the wording was misread before release [checked]: one player reported a 2 x 2 dragon's blast 5 run as 5 squares in every direction around it, another corrected them. A larger creature's Cone needs its own figure.
- None of them makes the cone wider for a larger creature. A bigger breath is a bigger value.

## 8. Up and down

**No rulebook read answers it.** Pathfinder's two pages say nothing on height; DC20 says only that a cone "gets taller and wider as it gets longer"; Draw Steel's cube and Lancer's cone say nothing. Tables fill the gap differently: for a 3.5 cone straight down, one thread [checked] gives a circle 75 feet wide, one 85 feet wide, and "a few 5ft squares". On angles: "that's when the trouble starts".

Three ways for 2d12, by the squares on the ground a Cone 5 covers (in front / on a corner):

| Your height above them | A: as wide up and down as sideways, aimed level | B: a quarter of an Emanation | C: aimed straight down |
|---|---|---|---|
| Level | 19 / 17 | 19 / 17 | none |
| 1 up | 18 / 16 | 19 / 17 | 1 |
| 2 up | 8 / 7 | 12 / 11 | 9 |
| 3 up | 3 / 2 | 12 / 11 | 25 |
| 4 up | none | 7 / 6 | 37 |
| 5 up | none | 1 / 1 | 9 |

- **A** (Foundry v0.0.953's window) nearly fails a flyer: 3 squares from 3 up.
- **B** has no aiming up or down: choose one of the eight directions seen from above, and height counts in the distance, as for an Emanation. A flyer never covers more than on the ground. It misses only what is straight above or below you.
- **C** covers up to 37 squares, twice the Cone's own 19, for being in the air. Aiming at a slant as well makes 26 directions where B has 8.

## 9. Squares instead of cones

- **4e** [read]: blast N is an N x N square adjacent to you. **Draw Steel** [read]: an "X cube"; the Dragon Knight's breath is a "3 cube within 1", a dragon's a "4 cube within 10". Neither has a cone.
- **Why 4e dropped cones:** no designer's reason was found. Players' guesses [checked]: a cone that "worked the same when used diagonally" was hard to draw on squares; simplicity. One secondhand story about a vote was contradicted in the same thread by a poster named Logan_Bonner.
- **Liked** [checked]: no templates to look up ("a royal pain in the rear to flip open a book, find the pattern, and count them out"). **Missed:** the look, dragon breath above all ("just plain dumb, like dragon breath").
- **The house rule that came back** [checked]: "A Cone 3 would be a 3x3 square with one square adjacent to it and to the user": again a start one square wide.
- **Against 2d12's Cone:** a square 3 has 9 squares, up to 3 of them next to you (Cone 3: 7 or 6, and 1). A square 5 has 25 (Cone 5: 19 or 17).

## 10. What Claude proposes (nothing decided but the slid corner)

1. **Keep the Cone.** What 4e's players praised in squares was not needing a template; counting distance gives that, and the figures show the rest.
2. **Placement:** in front or on a corner, and "exactly one square of a Cone is next to you".
3. **Larger creatures:** in front, from any one square of a side; on a corner, from the corner square. The value alone sets the size.
4. **Height: B.** One rule with the Emanation, eight directions, no gain from flying. If Lucas wants straight up or down, it should be its own smaller shape, not C.

## 10b. A with aiming, tried in 3D (2026-12-23)

Lucas leans to A. The page `archive/mockups/cone-3d.html` turns each shape and counts it. Its level Cone matches Foundry's `inCone` on all 8,788 squares checked. For every aim, Medium and Large, exactly one of its squares is next to you.

Ground squares by your height above the ground, from level with it to 5 up (Cone 5 / Cone 3):

| Aim | In front | On a corner |
|---|---|---|
| Level | 19, 18, 8, 3, 0, 0 / 7, 6, 0, 0, 0, 0 | 17, 16, 7, 2, 0, 0 / 6, 5, 0, 0, 0, 0 |
| Slanted down | 0, 19, 14, 18, 15, 3 / 0, 7, 6, 3, 0, 0 | 0, 17, 11, 11, 6, 1 / 0, 6, 3, 1, 0, 0 |
| Straight down | 0, 1, 9, 25, 37, 9 / 0, 1, 9, 9, 0, 0 | the same shape |

**Slanted never covers more ground than the level Cone does; straight down does.** So A with level and slanted aim, and no straight up or down, gives a flying creature a full breath and no bonus for height. What is exactly above or below you is missed, as with B. A slanted Cone starts one square up or down, so it misses everything at your own height.

## 10c. The shape as a maths problem (2026-12-23)

Lucas, marking four cubes that stood above their neighbors: "I am pretty sure this is much more of a math problem than it looks like. Any research or something we can do to try to come up with an absolute way to make it work well?"

**What a good Cone does:** starts at 1 cube; never passes its value, height counted; looks the same from the side as from above; no column taller than the one beside it toward the middle; never covers more ground from the air. Five height rules, each cut at the value or not, were tested for Cone 1 to 10 (`raw/2026-12-23-cone-shape-proof.py`). A second model checked the problem without seeing the first answer.

- **One rule passes everything: the Cone reaches up and down 1 less than its row's distance from you, and never past its value.** Straight, a row is a line of squares across the Cone. On a corner, the rows are diagonal.
- **Straight: it is the largest shape possible** whose outline is the map's Cone from above and from the side, and that never passes its value. More reach from the air needs aiming, or a shape that stops looking like a Cone.
- **Corner:** the window's rule (v0.0.953) leaves the edges taller than the middle from Cone 4. Diagonal rows fix it. Up to Cone 6 that is simply 1 less than the square's own distance.
- **Why the four cubes appeared:** height grew with each square's distance, and the squares at the sides of a row are farther than its middle.

Ground squares of a Cone 5 from level to 4 up: 19, 18, 8, 3, 0 in front; 17, 16, 8, 5, 0 on a corner. The book can print the number in each square (`raw/2026-12-23-cone-heights.png`), so nobody counts at the table.

**Aimed diagonally up or down**, the corner figure standing on its side works in the four straight directions (`raw/2026-12-23-cone-aimed-up.png`). It stays within its value for Cone 1 to 10 except two squares of Cone 8, which are cut. Set aside for something simpler.

**Over their heads, or under their feet** (`raw/2026-12-23-cone-ground.png`, `raw/2026-12-23-cone-flying.png`): the same squares on the map; your own height is skipped, and the Cone affects what is 1 square higher (or lower) than you, up to the square's number, a 0 counting as 1. Checked for Cone 1 to 10 and creatures 1 to 3 squares wide: never past its value, never at your own height. The 3D page shows level, over and under.

Web searches found no game with a written rule for this. The 1, 2, 1, 2 count has a name in digital geometry, octagonal distance (Rosenfeld and Pfaltz, 1968) [lead: search summaries].

## 11. Sources of the second pass

- [read] https://2e.aonprd.com/Rules.aspx?ID=2386 , https://2e.aonprd.com/Rules.aspx?ID=2384 ; https://steelcompendium.io/v2/Browse/rule/combat/area-of-effect/ , https://steelcompendium.io/v2/Browse/rule/combat/cube/ , https://steelcompendium.io/v2/Browse/ancestry/dragon-knight/ , https://steelcompendium.io/v2/Browse/monster/dragon/gloom-dragon/ ; https://lancer-rpg-operation-quiet-glass.vercel.app/mechanics/mech-combat/range-and-patterns/ ; D&D 4e Core, "Close Attack" and "Areas of Effect"; DC20 0.10.5, "Areas of Effect".
- [checked] EN World: https://www.enworld.org/threads/cones-in-4e.238174/ , https://www.enworld.org/threads/are-line-cone-effects-gone-if-so-why.228810 , https://www.enworld.org/threads/cones-and-lines.227104/ , https://www.enworld.org/threads/boom.232216 , https://www.enworld.org/threads/blasts.220970 , https://www.enworld.org/threads/cone-from-above.103897/ . D&D Beyond: https://www.dndbeyond.com/forums/dungeons-dragons-discussion/rules-game-mechanics/49323-grid-cone-confusion
- [lead] Paizo, not opened: https://paizo.com/threads/rzs43rpd , https://paizo.com/threads/rzs436na , https://paizo.com/threads/rzs2q8fk , https://paizo.com/threads/rzs2rr3d , https://paizo.com/threads/rzs2otqp
