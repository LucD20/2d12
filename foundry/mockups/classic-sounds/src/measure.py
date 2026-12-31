#!/usr/bin/env python3
"""Measures the finished OGG files: python3 src/measure.py [--today DIR] [--png DIR]
One table per set, what is out of bounds, and how far apart the sets are (today's sounds and the guitar too)."""
import argparse
import os
from multiprocessing import Pool

import numpy as np
import soundfile as sf
from scipy import signal

from tools import CEIL, CUES, OUT, SR, TARGET, hp, loudness, n, true_peak

SETS = [f"{d}/{s}" for d in ("loot", "melee", "forge", "armory", "town", "arcade") for s in ("heroes", "enemies")]
GUITAR = os.path.join(OUT, "..", "..", "tally-riffs", "sounds")
# The note checked in each pitched cue: (note, from, to) in seconds. The steps at their note; the results at the last chord.
S6 = lambda text: {f"step{i + 1}": (w, 0.004, 0.13) for i, w in enumerate(text.split())}
PITCH = {
    "town/heroes": S6("G3 Bb3 C4 D4 F4 G4") | {"tier2": ("G4", 0.4, 0.9), "tier3": ("G3", 0.7, 1.2), "crit": ("D5", 1.15, 1.7), "crit2": ("G4", 1.15, 1.7)},
    "town/enemies": S6("C3 Db3 Eb3 F3 Gb3 Bb3") | {"tier2": ("C3", 0.45, 0.95), "tier3": ("Gb3", 0.85, 1.4), "crit": ("Gb3", 1.2, 1.8), "crit2": ("C3", 1.2, 1.8)},
    "arcade/heroes": S6("E3 G3 A3 B3 D4 E4") | {"tier2": ("E3", 0.3, 0.8), "tier3": ("E3", 0.55, 1.1), "crit": ("E3", 0.85, 1.5), "crit2": ("E4", 0.85, 1.5)},
    "arcade/enemies": S6("B2 C3 D3 F3 G3 Bb3") | {"tier2": ("B2", 0.4, 0.9), "tier3": ("B2", 0.65, 1.2), "crit": ("B2", 1.0, 1.6), "crit2": ("B2", 1.0, 1.6)},
}


def db(v):
    return 20 * np.log10(max(float(v), 1e-9))


def read(path):
    x, sr = sf.read(path, always_2d=True)
    assert sr == SR
    return x


def cents(x, note, a, b):
    """How far the strongest partial within 60 cents of the note, or of its octave, lies from it."""
    f0 = 440.0 * 2 ** ((n(note) - 69) / 12.0)
    seg = x[int(a * SR): int(b * SR)]
    size = 1 << 19
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), size))
    found = []
    for k in (1, 2):
        lo, hi = (int(f0 * k * 2 ** (c / 1200) * size / SR) for c in (-60, 60))
        i = lo + int(np.argmax(spec[lo:hi]))
        found.append((1200 * np.log2(i * SR / size / (f0 * k)), spec[i]))
    w = np.array([m for _, m in found])
    return round(float(np.dot([c for c, _ in found], w) / w.sum()), 1)


def spectrum(x):
    p = np.abs(np.fft.rfft(x)) ** 2
    return np.fft.rfftfreq(len(x), 1 / SR), p


def measure(args):
    key, cue = args
    path = os.path.join(OUT, key, cue + ".ogg")
    x = read(path)[:, 0]
    kind = "step" if cue.startswith("step") else cue.replace("crit2", "crit")
    env, m = np.abs(x), dict(cue=cue)
    m["sec"], m["kb"] = round(len(x) / SR, 2), round(os.path.getsize(path) / 1024, 1)
    m["lufs"], m["tp"] = round(loudness(x), 1), round(db(true_peak(x)), 1)
    m["t50"] = round(1000 * int(np.argmax(env >= 0.5 * env.max())) / SR, 1)
    # the first 10 ms against the loudest moment: a cue whose second blow is the larger one still starts at once
    m["first"] = round(db(env[: int(0.01 * SR)].max()) - db(env.max()), 1)
    w = int((0.1 if len(x) > 0.4 * SR else 0.02) * SR)
    r = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, "valid"))
    fade = int((0.12 if len(x) > 0.4 * SR else 0.04) * SR)
    m["ring"] = round(db(r[max(0, len(x) - fade - w)]) - db(r.max()), 1)
    r20 = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, "same"))
    m["t20"] = round((len(r20) - int(np.argmax(r20[::-1] > r20.max() / 10))) / SR, 2)
    m["at90"] = round(db(r20[min(int(0.09 * SR), len(r20) - 1)]) - db(r20.max()), 0)
    m["end"] = round(db(np.sqrt((x[-220:] ** 2).mean())), 0)
    f, p = spectrum(x)
    m["centroid"] = int((np.sqrt(p) * f).sum() / np.sqrt(p).sum())        # over the amplitude spectrum
    m["power_c"] = int((p * f).sum() / p.sum())
    m["low"] = round(10 * np.log10(p[f < 250].sum() / p.sum()), 1)
    m["small"] = round(loudness(hp(x, 250, 4)) - loudness(x), 1)        # what a small speaker (nothing under 250 Hz) loses, dB
    m["over"] = round(10 * np.log10(p[f > (15000 if key.split("/")[0] in ("loot", "melee", "forge") else 11200)].sum() / p.sum() + 1e-12), 0)      # above the period's sample rate
    tail = x[-fade - int(0.2 * SR): -fade] if len(x) > 0.5 * SR else x[-fade - int(0.04 * SR): -fade]
    ft, pt = spectrum(tail * np.hanning(len(tail)))
    m["hiss"] = round(10 * np.log10(pt[ft > 5000].sum() / len(tail) ** 2 * 8 / 3 * 2 + 1e-14), 0)      # dBFS above 5 kHz in the last 0.2 s before the fade
    # a click: a jump between two samples far above what the 5 ms around it does, away from the loud parts
    d = np.abs(np.diff(x))
    around = np.sqrt(np.convolve(d ** 2, np.ones(441) / 441, "same")) + 1e-4
    m["jump"] = round(float((d / around)[len(d) // 2:].max()), 1)
    m["cents"] = cents(x, *PITCH[key][cue]) if cue in PITCH.get(key, {}) else None
    bad = []
    if abs(m["lufs"] - TARGET[kind]) > 0.7: bad.append(f"loudness {m['lufs']} for {TARGET[kind]}")
    if m["tp"] > db(CEIL[kind]) + 0.6: bad.append(f"peak {m['tp']}")
    if m["t50"] > 5 and m["first"] < -9: bad.append(f"attack {m['t50']} ms")
    if len(x) > 0.4 * SR and m["ring"] > -20: bad.append(f"ring {m['ring']}")
    if m["cents"] is not None and abs(m["cents"]) > 10: bad.append(f"{m['cents']} cents")
    if m["over"] > -45: bad.append(f"over {m['over']}")
    if key.split("/")[0] in ("loot", "melee", "forge") and m["small"] < -4: bad.append(f"small {m['small']}")
    if m["end"] > -66: bad.append(f"end {m['end']}")
    if kind == "step" and m["at90"] > -9: bad.append(f"step still {m['at90']} at 90 ms")
    m["bad"] = bad
    return key, m


def pile(key, result):
    """Steps 3 to 6, 90 ms apart, then the result: the true peak of the sum, and how far each step stands over what still sounds, in dB."""
    out, over = np.zeros(SR * 4), []
    for i, name in enumerate(["step3", "step4", "step5", "step6", result]):
        x = read(os.path.join(OUT, key, name + ".ogg"))[:, 0]
        a = int(i * 0.09 * SR)
        if i:
            under = np.sqrt((out[a: a + 1323] ** 2).mean())
            over.append(db(np.sqrt((x[:1323] ** 2).mean())) - db(under))
        out[a: a + len(x)] += x
    return f"{db(true_peak(out)):.1f} ({min(over[:-1]):.0f})"


def picture(key, path):
    """Spectrograms of a set side by side: 60 Hz to 14 kHz going up, 75 dB from black to white."""
    from PIL import Image, ImageDraw
    freq = np.geomspace(60, 14000, 300)[::-1]
    parts = []
    for cue in CUES:
        x = np.concatenate([np.zeros(1024), read(os.path.join(OUT, key, cue + ".ogg"))[:, 0], np.zeros(3000)])
        f, _, z = signal.stft(x, SR, nperseg=2048, noverlap=2048 - 256, window="hann")
        d = 20 * np.log10(np.abs(z) + 1e-7)
        parts.append(np.array([d[np.argmin(abs(f - q))] for q in freq])[:, ::1])
        parts.append(np.full((300, 6), 0.0))
    d = np.concatenate(parts, axis=1)
    v = np.clip((d + 90) / 75, 0, 1)
    rgb = np.stack([np.clip(v * 2, 0, 1), np.clip(v * 2 - 0.7, 0, 1), np.clip(0.6 - abs(v - 0.3) * 2, 0, 1) + np.clip(v * 4 - 3, 0, 1)], axis=2)
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8))
    pen, at = ImageDraw.Draw(im), 0
    for q in (100, 200, 500, 1000, 2000, 5000, 10000):
        y = int(np.argmin(abs(freq - q)))
        pen.line([(0, y), (8, y)], fill="white")
        pen.text((10, y - 5), str(q), fill="white")
    for i, cue in enumerate(CUES):
        pen.text((at + 3, 2), cue, fill="white")
        at += parts[2 * i].shape[1] + 6
    im.save(path)


EDGES = np.geomspace(60, 11000, 25)


def fingerprint(x):
    """24 bands (dB, mean taken out) and the loudness curve in 12 slices of the first 1.2 s: what the ear would use to tell two cues apart, roughly."""
    x = x.mean(axis=1) if x.ndim == 2 else x
    f, p = spectrum(np.pad(x, (0, max(0, SR // 2 - len(x)))))
    b = np.array([10 * np.log10(p[(f >= lo) & (f < hi)].sum() / p.sum() + 1e-5) for lo, hi in zip(EDGES[:-1], EDGES[1:])])
    e = np.array([(np.pad(x, (0, SR * 2))[int(i * 0.1 * SR): int((i + 1) * 0.1 * SR)] ** 2).mean() for i in range(12)])
    e = 10 * np.log10(e / e.max() + 1e-4)
    return np.concatenate([b - b.mean(), e - e.mean()])


def distance(prints, a, b):
    """Mean over the shared cues of the RMS difference between two fingerprints, dB."""
    both = [c for c in prints[a] if c in prints[b]]
    return float(np.mean([np.sqrt(((prints[a][c] - prints[b][c]) ** 2).mean()) for c in both]))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="sets to print and draw, e.g. loot,melee,forge")
    ap.add_argument("--today", help="folder written by today-wav.mjs")
    ap.add_argument("--png", help="write spectrograms here")
    a = ap.parse_args()
    show = [k for k in SETS if not a.only or k.split("/")[0] in a.only.split(",")]
    with Pool(4) as pool:
        rows = pool.map(measure, [(k, c) for k in show for c in CUES])
    cols = ["cue", "sec", "kb", "lufs", "tp", "t50", "first", "ring", "t20", "at90", "end", "centroid", "power_c", "low", "small", "over", "hiss", "jump", "cents"]
    for key in show:
        mine = [m for k, m in rows if k == key]
        steps = [m["centroid"] for m in mine[:6]]
        print(f"\n{key}  {sum(m['kb'] for m in mine):.0f} KB; steps rise: {all(x < y for x, y in zip(steps, steps[1:]))}; into tier3 / crit / crit2 in dBTP (a step over what still sounds, least, dB): {pile(key, 'tier3')} {pile(key, 'crit')} {pile(key, 'crit2')}")
        print(" ".join(f"{c:>8}" for c in cols))
        for m in mine:
            print(" ".join(f"{'' if m[c] is None else m[c]:>8}" for c in cols), " ".join("! " + b for b in m["bad"]))
    folders = {k: os.path.join(OUT, k) for k in SETS} | {"guitar/heroes": os.path.join(GUITAR, "h1"), "guitar/enemies": os.path.join(GUITAR, "e")}
    prints = {k: {c: fingerprint(read(os.path.join(p, c + ".ogg"))) for c in CUES} for k, p in folders.items()}
    if a.today:
        prints["today"] = {f[:-4]: fingerprint(read(os.path.join(a.today, f))) for f in sorted(os.listdir(a.today)) if f.endswith(".wav")}
    names = list(prints)
    for name, p in folders.items():
        if name.startswith("guitar"):
            g = [read(os.path.join(p, c + ".ogg")).mean(axis=1) for c in CUES]
            print(f"{name}: small " + " ".join(f"{loudness(hp(x, 250, 4)) - loudness(x):.1f}" for x in g))
    print("\ndistances (dB)\n" + " " * 16 + " ".join(f"{k[:7] + k[k.find('/'):][:4] if '/' in k else k:>12}" for k in names))
    for x in names:
        print(f"{x:16}" + " ".join(f"{distance(prints, x, y):12.1f}" for y in names))
    if a.png:
        os.makedirs(a.png, exist_ok=True)
        with Pool(4) as pool:
            pool.starmap(picture, [(k, os.path.join(a.png, k.replace("/", "-") + ".png")) for k in show])
