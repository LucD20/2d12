#!/usr/bin/env python3
"""Draw the playtest maps (art/scenes/<slug>.webp) from tools/scenes/layouts.json.

v0.0.836 (2026-12-18). One character a square, 100 px a square. Run it after changing a map, then build the packs:
    python3 tools/scenes/draw-scenes.py        (from foundry/twod12; needs Pillow)
The same layouts give the scenes their walls, Regions and lights (tools/scenes.mjs), so the picture and the rules can't disagree.
"""
import json, math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
S = 100
SOLID = set("#OtA")

def font(size):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, size)
    return ImageFont.load_default()

def noise(img, rnd, amount, n):
    d = ImageDraw.Draw(img, "RGBA")
    w, h = img.size
    for _ in range(n):
        x, y, r = rnd.randrange(w), rnd.randrange(h), rnd.randint(2, 9)
        v = rnd.randint(-amount, amount)
        col = (128 + v, 128 + v, 128 + v, 22) if v > 0 else (0, 0, 0, 22)
        d.ellipse((x - r, y - r, x + r, y + r), fill=col)

def cell_box(i, j, pad=0):
    return (j * S + pad, i * S + pad, (j + 1) * S - pad, (i + 1) * S - pad)

def draw_map(sc):
    rnd = random.Random(sc["slug"])
    g = sc["grid"]; H, W = len(g), len(g[0])
    style = sc.get("style", {})
    img = Image.new("RGB", (W * S, H * S), tuple(style.get("ground", (92, 110, 64))))
    noise(img, rnd, 40, W * H * 14)
    d = ImageDraw.Draw(img, "RGBA")
    floors = [tuple(f[:4]) for f in sc.get("floors", [])]
    inside = lambda i, j: any(r0 <= i <= r1 and c0 <= j <= c1 for r0, c0, r1, c1 in floors)
    # floors: stone flags
    for i in range(H):
        for j in range(W):
            if inside(i, j):
                x0, y0, x1, y1 = cell_box(i, j)
                base = 118 + rnd.randint(-10, 10)
                d.rectangle((x0, y0, x1, y1), fill=(base, base - 6, base - 14))
                d.line((x0, y0, x1, y0), fill=(70, 66, 60), width=2); d.line((x0, y0, x0, y1), fill=(70, 66, 60), width=2)
                if (i, j) != (0, 0) and rnd.random() < 0.35:   # scorch marks: the chapel burnt
                    cx, cy, r = x0 + rnd.randint(10, 90), y0 + rnd.randint(10, 90), rnd.randint(18, 46)
                    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(20, 16, 12, 70))
    for i in range(H):
        for j in range(W):
            ch = g[i][j]; x0, y0, x1, y1 = cell_box(i, j)
            if ch == "~":
                kind = style.get("difficult", "rubble")
                if kind == "rubble" and inside(i, j): kind = "pews"
                if kind == "pews":
                    d.rectangle((x0 + 4, y0 + 22, x1 - 4, y1 - 22), fill=(98, 62, 34))
                    d.line((x0 + 4, y0 + 50, x1 - 4, y0 + 50), fill=(60, 36, 18), width=3)
                    for _ in range(3):
                        cx, cy = x0 + rnd.randint(8, 92), y0 + rnd.randint(25, 75)
                        d.ellipse((cx - 9, cy - 6, cx + 9, cy + 6), fill=(25, 18, 12, 150))
                elif kind == "mud":
                    d.rectangle((x0, y0, x1, y1), fill=(82, 64, 40, 235))
                    for _ in range(5):
                        cx, cy, r = x0 + rnd.randint(5, 95), y0 + rnd.randint(5, 95), rnd.randint(6, 16)
                        d.ellipse((cx - r, cy - r * 0.6, cx + r, cy + r * 0.6), fill=(58, 44, 28, 200))
                else:   # rubble, scree
                    d.rectangle((x0, y0, x1, y1), fill=(105, 100, 90, 120))
                    for _ in range(9):
                        cx, cy, r = x0 + rnd.randint(6, 94), y0 + rnd.randint(6, 94), rnd.randint(5, 13)
                        t = rnd.randint(95, 150)
                        d.polygon([(cx - r, cy), (cx - r // 3, cy - r), (cx + r, cy - r // 2), (cx + r // 2, cy + r), (cx - r // 2, cy + r)], fill=(t, t - 4, t - 10), outline=(50, 48, 44))
            elif ch == "w":
                d.rectangle((x0, y0, x1, y1), fill=(42, 70, 72))
                for _ in range(3):
                    cx, cy = x0 + rnd.randint(10, 90), y0 + rnd.randint(10, 90)
                    d.arc((cx - 16, cy - 6, cx + 16, cy + 6), 200, 340, fill=(120, 160, 160, 140), width=2)
            elif ch == "r":
                d.rectangle((x0, y0, x1, y1), fill=(70, 72, 42))
                for _ in range(26):
                    cx, cy = x0 + rnd.randint(4, 96), y0 + rnd.randint(14, 98)
                    d.line((cx, cy, cx + rnd.randint(-6, 6), cy - rnd.randint(18, 34)), fill=(rnd.randint(120, 170), rnd.randint(140, 180), 70), width=3)
            elif ch == "X":
                d.rectangle((x0, y0, x1, y1), fill=(14, 12, 12))
                for k in range(6):
                    a = 60 - k * 10
                    if j > 0 and g[i][j - 1] != "X" and g[i][j - 1] != "=": d.rectangle((x0, y0, x0 + 14 - 2 * k, y1), fill=(70, 60, 50, a))
                    if j < W - 1 and g[i][j + 1] != "X" and g[i][j + 1] != "=": d.rectangle((x1 - 14 + 2 * k, y0, x1, y1), fill=(70, 60, 50, a))
            elif ch == "=":
                d.rectangle((x0, y0, x1, y1), fill=(14, 12, 12))
                for k in range(5):
                    yy = y0 + 4 + k * 19
                    d.rectangle((x0 - 2, yy, x1 + 2, yy + 15), fill=(118 + rnd.randint(-12, 12), 84, 50), outline=(60, 40, 22))
    fire = [(i, j) for i in range(H) for j in range(W) if g[i][j] == "f"]
    if fire:   # the pyre: one blaze over its squares
        i0, i1 = min(c[0] for c in fire), max(c[0] for c in fire); j0, j1 = min(c[1] for c in fire), max(c[1] for c in fire)
        x0, y0, x1, y1 = j0 * S, i0 * S, (j1 + 1) * S, (i1 + 1) * S
        cx, cy, R = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2
        for _ in range(26):   # the logs, criss-crossed
            a = rnd.random() * math.pi; L = R * rnd.uniform(0.5, 0.95); ox, oy = rnd.uniform(-R / 3, R / 3), rnd.uniform(-R / 3, R / 3)
            d.line((cx + ox - L * math.cos(a), cy + oy - L * math.sin(a), cx + ox + L * math.cos(a), cy + oy + L * math.sin(a)), fill=(58, 34, 20), width=14)
        glow = Image.new("RGBA", img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
        for k, (r, col) in enumerate(((1.15, (255, 110, 20, 90)), (0.9, (255, 140, 30, 150)), (0.62, (255, 190, 60, 190)), (0.32, (255, 240, 170, 220)))):
            gd.ellipse((cx - R * r, cy - R * r, cx + R * r, cy + R * r), fill=col)
        glow = glow.filter(ImageFilter.GaussianBlur(14)); img.paste(glow, (0, 0), glow); d = ImageDraw.Draw(img, "RGBA")
    # the solids last, with a shadow
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(shadow)
    for i in range(H):
        for j in range(W):
            ch = g[i][j]; x0, y0, x1, y1 = cell_box(i, j)
            if ch == "#": sd.rectangle((x0 + 8, y0 + 8, x1 + 8, y1 + 8), fill=(0, 0, 0, 120))
            elif ch in "OA": sd.ellipse((x0 + 14, y0 + 18, x1 - 2, y1 + 4), fill=(0, 0, 0, 110))
            elif ch == "t": sd.ellipse((x0 - 4, y0 + 6, x1 + 14, y1 + 22), fill=(0, 0, 0, 120))
    img.paste(shadow.filter(ImageFilter.GaussianBlur(6)), (0, 0), shadow.filter(ImageFilter.GaussianBlur(6)))
    d = ImageDraw.Draw(img, "RGBA")
    for i in range(H):
        for j in range(W):
            ch = g[i][j]; x0, y0, x1, y1 = cell_box(i, j)
            if ch == "#":
                d.rectangle((x0, y0, x1, y1), fill=(64, 60, 56))
                for row in range(4):
                    yy = y0 + row * 25; off = 0 if row % 2 else 25
                    for xx in range(x0 - off, x1, 50):
                        t = 70 + rnd.randint(-8, 14)
                        d.rectangle((max(xx, x0) + 2, yy + 2, min(xx + 50, x1) - 2, yy + 23), fill=(t, t - 4, t - 8))
                if rnd.random() < 0.5: d.rectangle((x0, y0, x1, y1), fill=(15, 10, 8, 70))
            elif ch == "O":
                t = 140 + rnd.randint(-15, 15)
                d.ellipse((x0 + 14, y0 + 12, x1 - 14, y1 - 16), fill=(t, t - 4, t - 10), outline=(60, 56, 50), width=3)
                d.ellipse((x0 + 26, y0 + 22, x0 + 46, y0 + 38), fill=(255, 255, 255, 40))
            elif ch == "A":
                d.rectangle((x0 + 10, y0 + 4, x1 - 10, y1 - 4), fill=(170, 164, 150), outline=(70, 66, 60), width=3)
            elif ch == "t":
                for r, col in ((60, (34, 58, 30)), (46, (44, 76, 38)), (26, (58, 96, 48))):
                    cx, cy = x0 + 50 + rnd.randint(-4, 4), y0 + 50 + rnd.randint(-4, 4)
                    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
    # start squares
    f = font(46)
    for i in range(H):
        for j in range(W):
            ch = g[i][j]
            if ch == "P" or ch.isdigit():
                x0, y0, x1, y1 = cell_box(i, j, 14)
                col = (40, 90, 170, 210) if ch == "P" else (160, 36, 30, 210)
                d.ellipse((x0, y0, x1, y1), fill=col, outline=(240, 236, 220), width=4)
                tb = d.textbbox((0, 0), ch, font=f)
                d.text(((x0 + x1) / 2 - (tb[2] - tb[0]) / 2 - tb[0], (y0 + y1) / 2 - (tb[3] - tb[1]) / 2 - tb[1]), ch, font=f, fill=(250, 248, 240))
    out = os.path.join(ROOT, "art", "scenes", f"{sc['slug']}.webp")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out, "WEBP", quality=82, method=6)
    print(out, os.path.getsize(out) // 1024, "KB")

if __name__ == "__main__":
    data = json.load(open(os.path.join(HERE, "layouts.json")))
    for sc in data["scenes"]: draw_map(sc)
