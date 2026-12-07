"""The one diagram for 'Forced Movement and height' (draft, Lucas 2026-12-07)."""
from diagrams import Svg, wrap, push_reach, CSS

rows, cols = 6, 8
a = Svg(rows, cols, 30, 'Side view. G stands on a ledge 1 square higher than you, diagonal from you. You use Pushed 3: G is pushed along its ledge, never up into the air')
for (i, j) in {(5, j) for j in range(cols)} | {(4, j) for j in range(4)}: a.cell(i, j, 'gobj')
for k, j in enumerate((2, 1, 0), 1): a.cell(3, j, 'greach'); a.text(3, j, k)
a.token(4, 4, 'Y', 'ally'); a.token(3, 3, 'G', 'enemy')
a.mark(0.5, 0.5, 'x')
b = Svg(6, 6, 30, 'The same, on the map. G is 1 square west of you: the push is measured here, as on flat ground')
for (di, dj), step in push_reach((3, 4), (3, 3), 3).items():
    i, j = 3 + di, 3 + dj
    if step and 0 <= i < 6 and 0 <= j < 6: b.cell(i, j, 'greach'); b.text(i, j, step)
b.token(3, 4, 'Y', 'ally'); b.token(3, 3, 'G', 'enemy')
fig = wrap([a.figure(), b.figure()], 'Left: the side view (up is height; brown is solid ground). Right: the map, seen from above. The numbered squares are where G can end, and the number is how many steps it takes. The red X is where a straight push of 3 "up and away" would end: without Vertical, it can\'t go there.')
page = f'''<!doctype html><html><head><meta charset="utf-8"><style>
body{{font:15px/1.45 'Source Sans 3',system-ui,sans-serif;background:#fff;color:#22201c;max-width:760px;margin:24px auto;padding:0 16px}}
.pushfig{{display:flex;flex-wrap:wrap;gap:18px;margin:14px 0}} .pushfig figure{{margin:0}} figcaption{{font-size:13px;margin-top:6px}} .figdesc{{flex-basis:100%;font-size:13px;color:#5a5245;margin:0}}
{CSS}</style></head><body data-theme="light">
<p>Forced Movement and Reposition move a creature along what it stands on, measured on the map as seen from above: they never lift it into the air or press it into the ground, unless the card says Vertical. Straight above or below the creature, a Push or a Pull doesn't move it.</p>
{fig}</body></html>'''
open('forced-height-one.html', 'w').write(page); print('ok')
