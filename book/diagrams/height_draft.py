"""Draft diagrams for 'Forced Movement and height' (Lucas 2026-12-07, option A: the map decides). Not in the book yet."""
from diagrams import Svg, wrap, push_reach, CSS
import html

def side(rows, cols, ground, caption, S=30):
    """A side view: row 0 is the highest; `ground` is a set of solid cells."""
    g = Svg(rows, cols, S, caption)
    for (i, j) in ground: g.cell(i, j, 'gobj')
    return g

def top_push(origin, target, N, rows, cols, caption, extra=None):
    g = Svg(rows, cols, 30, caption); r = push_reach(origin, target, N)
    for (di, dj), step in r.items():
        if step == 0: continue
        i, j = target[0] + di, target[1] + dj
        if 0 <= i < rows and 0 <= j < cols: g.cell(i, j, 'greach'); g.text(i, j, step)
    g.token(*origin, 'Y', 'ally'); g.token(*target, 'G', 'enemy')
    return g

figs = []
# 1. Lucas's picture: G on a ledge one level up, diagonal. Side view + the map.
rows, cols = 5, 8
ground = {(4, j) for j in range(cols)} | {(3, j) for j in range(0, 4)}
a = side(rows, cols, ground, '1. Side view. G stands on a ledge 1 square up, diagonal from you. Pushed 3: G slides along its ledge (1, 2, 3); it never rises into the air')
a.token(3, 4, 'Y', 'ally'); a.token(2, 3, 'G', 'enemy')
for k, j in enumerate((2, 1, 0), 1): a.cell(2, j, 'greach'); a.text(2, j, k)
a.arrow((4.5, 3.5), (0.9, 0.0 + 0.1), 'gdash')
b = top_push((2, 4), (2, 3), 3, 5, 6, '1. The same, on the map. G is 1 square west of you: the push is measured here, as on flat ground')
figs.append(wrap([a.figure(), b.figure()], 'Left: the side view (up is height). Right: the map, seen from above. The dashed arrow is the line of force in height; it is ignored: the map decides where G can go.'))

# 2. You are the higher one: G below on the floor, you on a balcony.
ground = {(4, j) for j in range(cols)} | {(3, j) for j in range(5, 8)}
c = side(rows, cols, ground, '2. Side view. You stand on a step 1 square up; G is below, diagonal. Pushed 3: G goes along the floor, away from you on the map')
c.token(2, 5, 'Y', 'ally'); c.token(3, 4, 'G', 'enemy')
for k, j in enumerate((3, 2, 1), 1): c.cell(3, j, 'greach'); c.text(3, j, k)
figs.append(wrap([c.figure()], 'G is never pushed down into the floor: the push follows the ground it stands on.'))

# 3. A raised block in the way: Collision, as with a wall.
ground = {(4, j) for j in range(cols)} | {(3, 0), (3, 1)}
d = side(rows, cols, ground, '3. Side view. Pushed 3 toward a block 1 square high. G does not climb it: G stops beside it and the block counts as a wall (Collision)')
d.token(3, 5, 'Y', 'ally'); d.token(3, 4, 'G', 'enemy')
for k, j in enumerate((3, 2), 1): d.cell(3, j, 'greach'); d.text(3, j, k)
d.mark(2.0, 3.5, 'x')
figs.append(wrap([d.figure()], 'Height changes only as the floor does, where G could walk it (a slope, stairs); anything it would have to climb stops it.'))

# 4. Straight above: any direction on the map for a Push; a Pull does nothing.
ground = {(4, j) for j in range(cols)}
e1 = side(rows, 5, ground, '4. Side view. You fly (or hang) straight above G')
e1.token(1, 2, 'Y', 'ally'); e1.token(3, 2, 'G', 'enemy')
g = Svg(5, 5, 30, '4. On the map you are in G\'s square (the ring). Pushed 2 may go any way: every square 1 or 2 steps out is open. Pulled: G is as close as the map allows, nothing happens')
for i in range(5):
    for j in range(5):
        k = max(abs(i - 2), abs(j - 2))
        if 0 < k <= 2: g.cell(i, j, 'greach'); g.text(i, j, k)
g.token(2, 2, 'G', 'enemy', ring='gend')
figs.append(wrap([e1.figure(), g.figure()], 'A Pushed from straight above or below picks any straight line on the map; its cone then follows that line, as usual.'))

# 5. Open: off an edge.
ground = {(4, j) for j in range(cols)} | {(3, j) for j in range(4, 8)} | {(2, j) for j in range(4, 8)}
f = side(rows, cols, ground, '5. Side view. Pushed 3 toward the edge of a drop 2 squares deep. Open: what a fall does is not written yet (logged)')
f.token(1, 6, 'Y', 'ally'); f.token(1, 5, 'G', 'enemy')
f.cell(1, 4, 'greach'); f.text(1, 4, 1); f.text(1, 3, '?'); f.text(3, 3, '?')
figs.append(wrap([f.figure()], 'Until a falling rule exists, a chasm is a Deadly Hazard (Imperiled covers the edge); a short drop waits on that rule.'))

page = f'''<!doctype html><html><head><meta charset="utf-8"><title>Forced Movement and height: draft diagrams</title><style>
body{{font:15px/1.45 'Source Sans 3',system-ui,sans-serif;background:#fff;color:#22201c;max-width:980px;margin:24px auto;padding:0 16px}}
h1{{font:600 22px 'Source Serif 4',Georgia,serif}} .pushfig{{display:flex;flex-wrap:wrap;gap:18px;margin:18px 0 26px;border-top:1px solid #d9d3c7;padding-top:14px}}
.pushfig figure{{margin:0}} figcaption{{font-size:13px;margin-top:6px}} .figdesc{{flex-basis:100%;font-size:13px;color:#5a5245;margin:0}}
{CSS}
</style></head><body data-theme="light"><h1>Forced Movement and height (option A, the map decides): draft</h1>
<p>Rule draft: <b>Pushed, Pulled, Slid and Reposition are measured on the map, seen from above, and move a creature along what it stands on. Its height changes only as its floor does, never into the air.</b> A card can say otherwise ("Pushed 2, up").</p>
{''.join(figs)}</body></html>'''
open('/home/user/2d12/book/diagrams/forced-height-draft.html', 'w').write(page)
print('ok')
