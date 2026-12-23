#!/usr/bin/env python3
"""Measures the finished OGG files: python3 src/measure.py [--json FILE] [--png DIR]
Prints one table per set and the worst case of four steps running into a result."""
import argparse
import json
import os
import subprocess

import numpy as np
import soundfile as sf
from scipy import signal

import gen
from gen import CUES, SR, loudness, n, true_peak

OUT = gen.OUT

# The note each cue is built on (the one the tuning is checked against).
ROOT = {
    "h1": dict(zip(CUES + ["crit2"], "D2 F2 G2 A2 C3 D3 - - - D2 D2 D2 D2 D2".split())),
    "h2": dict(zip(CUES + ["crit2"], "D2 F2 G2 A2 C3 D3 - - - D2 D2 D2 D2 D2".split())),
    "h": dict(zip(CUES + ["crit2"], "D3 E3 F#3 A3 B3 D4 - - - D2 D2 D2 D2 D2".split())),
    "e": dict(zip(CUES + ["crit2"], "C3 Db3 Eb3 F#3 G3 Bb3 - - - C2 C2 C2 C2 C2".split())),
    "a": dict(zip(CUES, "D2 F2 G2 A2 C3 D3 - - - D2 D2 D2 D2".split())),
    "b": dict(zip(CUES, "E4 G4 A4 B4 D5 E5 - - - E2 E2 E2 E2".split())),
    "c": dict(zip(CUES, "C3 Db3 Eb3 F#3 G3 Bb3 - - - C2 C2 C2 C2".split())),
    "d": dict(zip(CUES, "G3 A3 B3 D4 E4 G4 - - - G2 G2 G2 G2".split())),
}


def db(v):
    return 20 * np.log10(max(float(v), 1e-9))


def cents_off(mono, note, a, b):
    """Distance in cents between the partials found and the note's octaves (1, 2, 4 times its frequency)."""
    f0 = 440.0 * 2 ** ((n(note) - 69) / 12.0)
    seg = mono[int(a * SR): int(b * SR)]
    size = 1 << 19
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), size))
    found = []
    for k in (1, 2, 4):
        f = f0 * k
        if f > 3000:
            break
        lo, hi = int(f * 2 ** (-60 / 1200) * size / SR), int(f * 2 ** (60 / 1200) * size / SR) + 1
        i = lo + int(np.argmax(spec[lo:hi]))
        found.append((1200 * np.log2(i * SR / size / f), spec[i]))
    w = np.array([m for _, m in found])
    return float(np.dot([c for c, _ in found], w) / w.sum())


def measure(path, key, cue):
    x, sr = sf.read(path, always_2d=True)
    assert sr == SR
    mono = x.mean(axis=1)
    env = np.abs(x).max(axis=1)
    peak = env.max()
    m = dict(cue=cue, ch=x.shape[1], sec=round(len(x) / SR, 3), kb=round(os.path.getsize(path) / 1024, 1),
             tp=round(db(true_peak(x)), 1), lufs=round(loudness(x if x.shape[1] == 2 else mono), 1),
             t50=round(1000 * int(np.argmax(env >= 0.5 * peak)) / SR, 1),
             end=round(db(np.sqrt((x[-220:] ** 2).mean())), 0))
    # Spectrum of the ringing part (after the pick, before the fade).
    a, b = (0.01, min(0.12, len(x) / SR - 0.04)) if cue.startswith("step") or cue == "bane" else (0.08, min(0.6, len(x) / SR - 0.1))
    if cue == "damage":
        a, b = 0.03, 0.17
    if key == "h2" and cue == "tier2":
        a, b = 0.35, 0.8
    if key in ("h1", "h2") and cue == "tier3":
        a, b = 0.45, 0.95          # the last chord, after the riff
    if key in ("h1", "h2", "e") and cue.startswith("crit"):
        a = 0.85 if key != "e" else 1.1
        b = a + 0.5
    elif cue.startswith("crit"):
        a, b = len(x) / SR - 0.8, len(x) / SR - 0.2
    seg = mono[int(a * SR): int(b * SR)]
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2
    f = np.fft.rfftfreq(len(seg), 1 / SR)
    m["centroid"] = int(round((f * spec).sum() / spec.sum()))
    whole = np.abs(np.fft.rfft(mono)) ** 2
    fw = np.fft.rfftfreq(len(mono), 1 / SR)
    band = signal.sosfilt(signal.butter(4, [80, 250], "bandpass", fs=SR, output="sos"), mono)
    w4 = int(0.4 * SR)
    m["lowdb"] = round(db(np.sqrt(np.convolve(band ** 2, np.ones(w4) / w4, "valid").max() if len(band) > w4 else (band ** 2).mean())), 1)     # loudest 400 ms of 80 to 250 Hz, dBFS
    m["low"] = round(10 * np.log10(whole[(fw >= 80) & (fw <= 250)].sum() / whole.sum() + 1e-12), 1)     # 80 to 250 Hz over the whole cue, dB of its total
    m["above6k"] = round(10 * np.log10(spec[f > 6000].sum() / spec.sum() + 1e-12), 0)
    # Decay: level 100 ms (steps) or 400 ms (the rest) after the loudest 20 ms.
    hop = int(0.02 * SR)
    rms = np.array([np.sqrt((mono[i: i + hop] ** 2).mean()) for i in range(0, len(mono) - hop, hop // 2)])
    later = int((0.1 if m["sec"] < 0.4 else 0.4) / 0.01)
    top = int(np.argmax(rms))
    m["decay"] = round(db(rms[min(top + later, len(rms) - 1)]) - db(rms[top]), 0)
    # Ring-down: the 100 ms before the closing fade against the loudest 100 ms; and when the cue has fallen 20 dB for good.
    fade = int((0.16 if key in ("h1", "h2", "e") and not cue.startswith(("step", "bane", "tier1")) else 0.05 if cue.startswith(("step", "bane")) else 0.12) * SR)
    w = int(0.1 * SR)
    r100 = np.sqrt(np.convolve(mono ** 2, np.ones(w) / w, "valid"))
    m["ring"] = round(db(r100[max(0, len(mono) - fade - w)]) - db(r100.max()), 1)
    r20 = np.sqrt(np.convolve(mono ** 2, np.ones(882) / 882, "same"))
    m["t20"] = round((len(r20) - int(np.argmax(r20[::-1] > r20.max() / 10))) / SR, 2)
    note = ROOT[key][cue]
    m["cents"] = None if note == "-" else round(cents_off(mono, note, a, b), 1)
    if x.shape[1] == 2:
        l, r = x[:, 0], x[:, 1]
        m["corr"] = round(float(np.dot(l, r) / np.sqrt(np.dot(l, l) * np.dot(r, r))), 2)
        m["monodrop"] = round(db(np.sqrt((mono ** 2).mean())) - db(np.sqrt(((l ** 2 + r ** 2) / 2).mean())), 1)
    return m


def pile_up(key, result):
    """Steps 3 to 6, 90 ms apart, then the result 90 ms after the last: the true peak of the sum."""
    files = [f"step{i}" for i in (3, 4, 5, 6)] + [result]
    out = np.zeros((SR * 4, 2))
    for i, name in enumerate(files):
        x, _ = sf.read(os.path.join(OUT, key, name + ".ogg"), always_2d=True)
        a = int(i * 0.09 * SR)
        out[a: a + len(x)] += x if x.shape[1] == 2 else np.repeat(x, 2, axis=1)
    return round(db(true_peak(out)), 1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--json")
    ap.add_argument("--png")
    ap.add_argument("--sets", default="h1,h2,e,h,a,b,c,d")
    ap.add_argument("--dir", help="measure another folder of sets (the guitar alone: gen.py --dry)")
    a = ap.parse_args()
    OUT = a.dir or OUT
    allm = {}
    cols = ["cue", "ch", "sec", "kb", "tp", "lufs", "t50", "end", "ring", "t20", "low", "centroid", "above6k", "decay", "cents", "corr", "monodrop"]
    for key in a.sets.split(","):
        rows = [measure(os.path.join(OUT, key, c + ".ogg"), key, c) for c in CUES + ["crit2"] if os.path.exists(os.path.join(OUT, key, c + ".ogg"))]
        allm[key] = dict(rows=rows, kb=round(sum(r["kb"] for r in rows), 1), pile={c: pile_up(key, c) for c in ("tier3", "crit")}, pile2=pile_up(key, "crit2") if key not in "abcd" else None)
        print(f"\nSet {key.upper()}  ({allm[key]['kb']} KB)   steps into tier3: {allm[key]['pile']['tier3']} dBTP, into crit: {allm[key]['pile']['crit']} dBTP")
        print(" ".join(f"{c:>8}" for c in cols))
        for r in rows:
            print(" ".join(f"{'' if r.get(c) is None else r[c]:>8}" for c in cols))
        if a.png:
            os.makedirs(a.png, exist_ok=True)
            ins = sum((["-i", os.path.join(OUT, key, c + ".ogg")] for c in ("step1", "step6", "bane", "explode", "tier1", "tier2", "tier3", "crit", "crit2" if key not in "abcd" else "damage")), [])
            subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex",
                            "".join(f"[{i}:a]aformat=channel_layouts=stereo,apad=pad_dur=0.15[p{i}];" for i in range(9)) + "".join(f"[p{i}]" for i in range(9)) +
                            "concat=n=9:v=0:a=1,showspectrumpic=s=1500x520:mode=combined:scale=log:fscale=log:legend=1:stop=12000:drange=80",
                            os.path.join(a.png, f"spec-{key}.png")], check=True)
    if a.json:
        json.dump(allm, open(a.json, "w"), indent=1)
