# The measures of book/research/painted-icons.md, for the PNGs measure.mjs wrote: python3 measure.py OUTDIR  -> prints, and writes measures.json here.
# Inside the edge: mean saturation, mean luminance ("brightness"), share of pixels under luminance 0.3 ("deep shadow"); on the edge: share under 0.2.
import sys, glob, colorsys, json, os, statistics as st
from PIL import Image
def an(f):
    i = Image.open(f).convert('RGBA'); w, h = i.size; a = i.load()
    op = lambda x, y: 0 <= x < w and 0 <= y < h and a[x, y][3] > 160
    P = [(x, y) for x in range(w) for y in range(h) if op(x, y)]
    lum = lambda x, y: (.299 * a[x, y][0] + .587 * a[x, y][1] + .114 * a[x, y][2]) / 255
    E = set(p for p in P if not all(op(p[0] + dx, p[1] + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))))
    I = [p for p in P if p not in E] or P
    sv = [colorsys.rgb_to_hsv(*[c / 255 for c in a[x, y][:3]]) for x, y in I]; L = [lum(*p) for p in I]
    return dict(sat=st.mean(s[1] for s in sv), lum=st.mean(L), dark=sum(l < .3 for l in L) / len(L), edgeDark=sum(lum(*p) < .2 for p in E) / len(E))
out = {}
for name, d in (('round 2', 'f'), ('round 3', 'g')):
    R = {os.path.basename(f)[:-4]: an(f) for f in sorted(glob.glob(f'{sys.argv[1]}/{d}/*.png'))}
    out[name] = {k: round(st.median(r[k] for r in R.values()), 2) for k in ('sat', 'lum', 'dark', 'edgeDark')}
    print(name, out[name])
    if d == 'g': print('  each:', ' '.join(f"{k} {r['lum']:.2f}/{r['dark']:.0%}" for k, r in R.items()))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'measures.json'), 'w'))
