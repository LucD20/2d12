"""Arcade: a 4-operator FM chip (8 voices, sine operators, one of them feeding back into itself) and drums kept as 4-bit samples at 8000 Hz.
The chip is modelled here on the YM2151's scheme (operators feeding operators, envelopes in dB, detune); it is no exact emulation. The drums are soundfont
recordings, the clash is a struck bar or plate, all put through the sample format.
Heroes: E minor, 168 BPM. Enemies: B with the flat second and the flat fifth, 120 BPM."""
import math

import numpy as np
from scipy import signal

from tools import BAR, SR, Notes, adpcm, burst, fade_tail, gain, hp, lp, mix, n, norm, plate, struck

FS = 2 * SR
BANKS = {"kit": (9, 0, [36, 38, 41, 49], 1.6)}


def op(mul, tl, d1, sl, d2, ar=0.002, det=0.0):
    """One operator. mul: its frequency against the note's; tl: dB under full; ar: attack (s); d1: first decay (dB/s) down to sl (dB); d2: second decay (dB/s)."""
    return dict(mul=mul, tl=tl, d1=d1, sl=sl, d2=d2, ar=ar, det=det)


# alg: which operator feeds which. "pairs": 1>2 + 3>4. "stack": 1>2>3>4. fb: how much operator 1 feeds itself (0 to 7).
PATCH = {
    "stab": dict(alg="pairs", fb=5, ops=[op(1, 17, 60, 6, 6, 0.004), op(1, 0, 14, 4, 9), op(1, 19, 40, 8, 6, 0.006, 5), op(2, 5, 18, 6, 12)]),
    "lead": dict(alg="pairs", fb=5, ops=[op(1, 19, 30, 5, 4, 0.004), op(1, 0, 8, 3, 6), op(2, 22, 40, 6, 5, 0.004, 4), op(1, 4, 8, 3, 6, det=-6)]),
    "bass": dict(alg="stack", fb=5, ops=[op(1, 30, 40, 9, 12), op(1, 27, 60, 9, 14), op(1, 22, 45, 9, 12), op(1, 0, 14, 6, 14)]),
    "slap": dict(alg="pairs", fb=4, ops=[op(3, 23, 260, 24, 60), op(1, 0, 70, 12, 60), op(1, 22, 120, 18, 40), op(1, 4, 60, 12, 60)]),
    "bell": dict(alg="pairs", fb=0, ops=[op(3.5, 27, 26, 12, 12), op(1, 0, 18, 12, 14), op(7.07, 32, 60, 18, 20), op(2, 9, 26, 12, 18, det=4)]),
    "grunt": dict(alg="pairs", fb=0, ops=[op(2, 23, 60, 12, 40), op(1, 0, 30, 9, 40), op(1, 27, 90, 12, 40), op(3, 9, 60, 12, 40, det=-2)]),
    # the chip's own uneven ratios (1.41, 1.57, 1.73): iron
    "iron": dict(alg="pairs", fb=3, ops=[op(1.41, 21, 30, 12, 12), op(1, 0, 20, 12, 14), op(1.73, 23, 40, 12, 14), op(0.5, 5, 16, 9, 12)]),
    "growl": dict(alg="pairs", fb=4, ops=[op(1, 15, 30, 6, 5, 0.003), op(1, 0, 10, 4, 8), op(0.5, 18, 30, 6, 6, 0.004), op(2, 3, 12, 4, 10, det=-6)]),
}


def envelope(o, size, held, rel):
    t = np.arange(size) / FS
    knee = o["ar"] + o["sl"] / o["d1"]
    db = np.where(t < knee, np.maximum(t - o["ar"], 0) * o["d1"], o["sl"] + (t - knee) * o["d2"])
    db = db + np.maximum(t - held, 0) * rel
    return np.minimum(t / o["ar"], 1.0) * 10 ** (-(o["tl"] + np.minimum(db, 96)) / 20)


def fm(patch, note, held, vel=0.0, bend=None, rel=160.0, bright=0.0):
    """One voice. vel: dB on the output; bright: dB on what modulates (more = harder); bend: f(seconds) -> semitones; rel: dB/s once let go."""
    p = PATCH[patch]
    note = n(note) if isinstance(note, str) else note
    size = int((held + min(0.4, 60 / rel)) * FS)
    t = np.arange(size) / FS
    f = 440.0 * 2 ** ((note - 69 + (bend(t) if bend else 0.0) * np.ones(size)) / 12)
    ph = [2 * np.pi * np.cumsum(f * o["mul"] * 2 ** (o["det"] / 1200)) / FS for o in p["ops"]]
    env = [envelope(o, size, held, rel) for o in p["ops"]]
    deep = 8 * math.pi * gain(bright)
    if p["fb"]:
        k, a, b, out = math.pi * 2 ** (p["fb"] - 5) / 2, 0.0, 0.0, [0.0] * size
        sin = math.sin
        for i, (q, e) in enumerate(zip(ph[0].tolist(), env[0].tolist())):
            a, b = sin(q + k * (a + b) * e * 6), a       # the feedback follows operator 1's own level
            out[i] = a * e
        one = np.array(out)
    else:
        one = np.sin(ph[0]) * env[0]
    if p["alg"] == "pairs":
        y = np.sin(ph[1] + deep * one) * env[1] + np.sin(ph[3] + deep * np.sin(ph[2]) * env[2]) * env[3]
    else:
        two = np.sin(ph[1] + deep * one) * env[1]
        three = np.sin(ph[2] + deep * two) * env[2]
        y = np.sin(ph[3] + deep * three) * env[3]
    y[-400:] *= np.linspace(1, 0, 400)
    return signal.resample_poly(y, 1, 2) * gain(vel), size / FS


class Chip:
    """Collects the FM notes of one cue and counts its voices (a note let go gives its voice back after 10 ms); `drum` adds a 4-bit sample (it has its own chip)."""

    def __init__(self, total, kit):
        self.x, self.d, self.kit, self.v = np.zeros(int(total * SR)), np.zeros(int(total * SR)), kit, []

    def note(self, at, patch, note, held, vel=0.0, **kw):
        y, long = fm(patch, note, held, vel, **kw)
        a = int(at * SR)
        y = y[: len(self.x) - a]
        self.x[a: a + len(y)] += y
        self.v.append((at, at + held + 0.01))
        return self

    def chord(self, at, patch, notes, held, vel=0.0, **kw):
        for k in notes.split():
            self.note(at, patch, k, held, vel, **kw)
        return self

    def run(self, at, patch, notes, s, vel=0.0, **kw):
        for i, k in enumerate(notes.split()):
            if k != "-":
                self.note(at + i * s, patch, k, s * 0.86, vel, **kw)
        return self

    def drum(self, at, what, db=0.0):
        y = self.kit[what]
        a = int(at * SR)
        y = y[: len(self.d) - a]
        self.d[a: a + len(y)] += y * gain(db)
        return self

    def out(self, drums=0.0):
        """drums: the samples' peak against the FM's, dB."""
        most = max((sum(a <= t < b for a, b in self.v) for t, _ in self.v), default=0)
        assert most <= 8, f"{most} FM voices at once"
        if not self.d.any():
            return self.x
        return norm(self.x) + norm(self.d) * gain(drums) if self.x.any() else self.d


def samples(r, low):
    """The board's drum samples. low: semitones down for the enemies."""
    k = r.b["kit"]
    raw = lambda note, dur, tau: fade_tail(k.get(note, 112)[: int(dur * SR)] * np.exp(-np.arange(int(dur * SR)) / SR / tau), dur * 0.3)
    slow = lambda x: x if not low else np.interp(np.arange(0, len(x) - 1, 2 ** (low / 12)), np.arange(len(x)), x)
    clash = mix(0.5, (0, struck(760, BAR, 0.14, 0.5, tilt=0.2, seed=5), 0), (0, burst(0.12, 0.02, 700, 4000, 6), -1)) if not low else \
        mix(0.6, (0, struck(300, plate(1, 0.83, 16), 0.14, 0.6, seed=7, contact=0.6), 0), (0, burst(0.2, 0.035, 300, 3000, 8), -2))
    return {"kick": adpcm(norm(slow(raw(36, 0.4, 0.12)))), "snare": adpcm(norm(slow(raw(38, 0.4, 0.1)))), "tom": adpcm(norm(slow(raw(41, 0.7, 0.2)))),
            "crash": adpcm(norm(lp(hp(slow(raw(49, 1.3, 0.35)), 400), 3600)), 11025) * 0.6, "clash": adpcm(norm(clash)),
            "thud": adpcm(mix(0.25, (0, slow(raw(41, 0.25, 0.06)), 0), (0, burst(0.2, 0.03, 150, 1500, 9), -8)))}


def shake(depth=0.18, rate=5.5, after=0.25):
    return lambda t: depth * np.clip((t - after) / 0.4, 0, 1) * np.sin(2 * np.pi * rate * t)


def heroes(work):
    kit = samples(Notes(work, BANKS), 0)
    new = lambda total: Chip(total, kit)
    c, ring = {}, {}
    s = 60 / 168 / 4
    # The numbers: a hard plucked string, harder each time.
    for i, note in enumerate("E3 G3 A3 B3 D4 E4".split()):
        c[f"step{i + 1}"] = new(0.2).note(0, "slap", note, 0.055, bright=-1 + 1.3 * i, rel=300).out()
    c["bane"] = new(0.32).note(0, "slap", "E3", 0.2, bend=lambda t: -9 * np.clip(t / 0.2, 0, 1)).drum(0, "thud").out(-3)
    ch = new(0.75).run(0, "slap", "E3 B3 E4", s * 0.6, bright=2).chord(1.8 * s, "stab", "B3 E4 B4", 0.5, bright=2).note(1.8 * s, "bass", "E2", 0.45, 2)
    c["explode"] = ch.drum(0, "clash", -4).drum(1.8 * s, "snare").out(-2)
    ring["explode"] = 0.2
    # Tier 1: two short notes, the second a semitone under the first and sagging.
    c["tier1"] = new(0.55).chord(0, "stab", "E3 B3", 0.1, bright=-5).chord(1.5 * s, "stab", "Eb3 Bb3", 0.17, bright=-7, rel=120, bend=lambda t: -1.5 * np.clip((t - 0.06) / 0.2, 0, 1)).drum(0, "thud").out(-3)
    ring["tier1"] = 0.14
    # Tier 2: D, then E, in fifths.
    ch = new(1.1).chord(0, "stab", "D3 A3 D4", 1.6 * s).note(0, "bass", "D2", 1.6 * s, 2).chord(2 * s, "stab", "E3 B3 E4", 0.8).note(2 * s, "bass", "E2", 0.8, 3)
    c["tier2"] = ch.drum(0, "kick").drum(2 * s, "snare").drum(2 * s, "clash", -5).out(-1)
    ring["tier2"] = 2 * s + 0.2
    # Tier 3: E, G, A in fifths, then E held, the lead on B and a bell on the last chord.
    T, h = 5 * s + 1.45, 5 * s
    ch = new(T)
    for at, chord, low, held in ((0, "E3 B3 E4", "E2", 1.7), (2, "G3 D4 G4", "G2", 0.8), (3, "A3 E4 A4", "A2", 1.7)):
        ch.chord(at * s, "stab", chord, held * s).note(at * s, "bass", low, held * s, 3)
    ch.chord(h, "stab", "E3 B3 E4", 1.3, bright=1).note(h, "bass", "E2", 1.3, 4).note(h, "lead", "B4", 1.2, -3, bend=shake()).note(h, "bell", "E5", 1.3, -5)
    c["tier3"] = ch.drum(0, "kick").drum(2 * s, "kick", -2).drum(3 * s, "snare", -2).drum(4.5 * s, "snare", -7).drum(h, "kick").drum(h, "clash", -2).drum(h, "crash", 0).out(-1)
    ring["tier3"] = h + 0.35
    # Criticals: one stab, a run of sixteenths on two detuned leads, the last chord with a bell. 1 climbs E F# G B A B D, up to E; 2 falls E D B A G F# D, home to E below.
    T, h = 8 * s + 1.55, 8 * s
    for name, run, under, end, low, bell in (("crit", "E4 F#4 G4 B4 A4 B4 D5", (("C3 G3", "C2", 3, 1.8), ("D3 A3", "D2", 5, 2.7)), "E5", "E2", "B5"),
                                             ("crit2", "E5 D5 B4 A4 G4 F#4 D4", (("A2 E3", "A2", 3, 1.8), ("D3 A3", "D2", 5, 2.7)), "E4", "E2", "E5")):
        ch = new(T).chord(0, "stab", "E3 B3 E4", 1.4 * s, bright=1).note(0, "bass", "E2", 2.6 * s, 3)
        ch.run(s, "lead", run, s, 1).run(s, "lead", run, s, -4, bend=lambda t: 0.12)
        for chord, lo, at, held in under:
            ch.chord(at * s, "stab", chord, held * s, -3).note(at * s, "bass", lo, held * s, 3)
        ch.chord(h, "stab", "E3 B3 G4", 1.35, bright=1).note(h, "bass", low, 1.35, 4).note(h, "lead", end, 1.3, 1, bend=shake()).note(h, "lead", end, 1.3, -4, bend=lambda t: 0.12 + shake()(t)).note(h, "bell", bell, 1.35, -6)
        for at, what, db in ((0, "kick", 0), (0, "clash", -4), (2, "kick", -4), (3, "snare", -3), (5, "kick", -2), (6, "snare", -6), (7, "snare", -3), (7.5, "snare", -3)):
            ch.drum(at * s, what, db)
        c[name] = ch.drum(h, "kick").drum(h, "clash", -2).drum(h, "crash", 1).out(-1)
        ring[name] = h + 0.35
    c["damage"] = new(0.65).chord(0, "stab", "E3 B3", 0.12, bright=1).note(0, "bass", "E2", 0.35, 4).drum(0, "clash", -2).drum(0, "kick").drum(1.2 * s, "thud", -4).out(0)
    ring["damage"] = 0.2
    return c, ring


def enemies(work):
    kit = samples(Notes(work, BANKS), -4)
    new = lambda total: Chip(total, kit)
    c, ring = {}, {}
    s = 60 / 120 / 4
    for i, note in enumerate("B2 C3 D3 F3 G3 Bb3".split()):
        c[f"step{i + 1}"] = new(0.2).note(0, "grunt", note, 0.05, bright=3 + 0.5 * i, rel=340).note(0, "iron", note, 0.02, -11, bright=-1, rel=600).out()
    c["bane"] = new(0.34).note(0, "growl", "A2", 0.14, bright=-6, rel=300, bend=lambda t: -8 * np.clip(t / 0.22, 0, 1)).drum(0, "thud").out(-2)
    ch = new(0.8).run(0, "growl", "B2 F3", s * 0.5, bright=-2).chord(s, "growl", "C3 F3 B3", 0.45, bright=-2).note(s, "bass", "B1", 0.45, 0)
    c["explode"] = ch.drum(0, "clash", 0).drum(0, "kick", -2).drum(s, "snare", -2).out(-1)
    ring["explode"] = 0.24
    c["tier1"] = new(0.6).chord(0, "growl", "C3 F#3", 0.11, bright=-7).chord(1.2 * s, "growl", "B2 F3", 0.26, bright=-9, bend=lambda t: -1.5 * np.clip((t - 0.06) / 0.2, 0, 1)).drum(0, "thud").out(-2)
    ring["tier1"] = 0.2
    # Tier 2: C falling to B, the flat second.
    ch = new(1.2).chord(0, "growl", "C3 G3", 1.6 * s, bright=-3).note(0, "bass", "C2", 1.6 * s, 0).chord(2 * s, "growl", "B2 F#3", 0.8, bright=-3).note(2 * s, "bass", "B1", 0.8, 1).note(2 * s, "iron", "B2", 0.8, -4)
    c["tier2"] = ch.drum(0, "kick").drum(2 * s, "snare").drum(2 * s, "clash", -4).out(-1)
    ring["tier2"] = 2 * s + 0.25
    # Tier 3: B, D, C, then B with the flat fifth F over it and an iron bell.
    T, h = 4 * s + 1.5, 4 * s
    ch = new(T)
    for at, chord, low, held in ((0, "B2 F#3", "B1", 1.7), (2, "D3 A3", "D2", 0.8), (3, "C3 G3", "C2", 0.8)):
        ch.chord(at * s, "growl", chord, held * s, bright=-2).note(at * s, "bass", low, held * s, 1)
    ch.chord(h, "growl", "B2 F#3 B3", 1.35, bright=-2).note(h, "bass", "B1", 1.35, 2).note(h, "lead", "F4", 1.2, -5, bright=-5, bend=shake(0.3, 4.2)).note(h, "iron", "B3", 1.35, -3)
    c["tier3"] = ch.drum(0, "kick").drum(2 * s, "tom", -2).drum(3 * s, "tom").drum(h, "kick").drum(h, "clash").drum(h, "crash", -4).out(0)
    ring["tier3"] = h + 0.4
    # Criticals: 1 climbs C D F E F G and stops on Bb; 2 falls A F E D F C to B, C rubbing against it.
    T, h = 7 * s + 1.5, 7 * s
    for name, run, end, rub, low in (("crit", "C3 D3 F3 E3 F3 G3", "Bb3", "F3", ("G2 D3", "G1")), ("crit2", "A3 F3 E3 D3 F3 C3", "B2", "C3", ("F2 C3", "F1"))):
        ch = new(T).chord(0, "growl", "B2 F#3 B3", 1.5 * s, bright=-2).note(0, "bass", "B1", 3.7 * s, 1).run(s, "lead", run, s, 0, bright=-4).run(s, "growl", run, s, -3, bright=-3)
        ch.chord(4 * s, "growl", low[0], 2.8 * s, -3, bright=-4).note(4 * s, "bass", low[1], 2.8 * s, 1)
        ch.chord(h, "growl", "B2 F#3", 1.35, bright=-2).note(h, "bass", "B1", 1.35, 2).note(h, "lead", end, 1.3, 0, bright=-4, bend=shake(0.3, 4.2)).note(h, "growl", end, 1.3, -4, bright=-3).note(h, "lead", rub, 1.3, -7, bright=-5).note(h, "iron", "B3", 1.35, -2)
        for at, what, db in ((0, "kick", 0), (0, "clash", -4), (2, "tom", -4), (4, "kick", -1), (5, "tom", -3), (6, "tom", -2), (6.5, "tom", 0)):
            ch.drum(at * s, what, db)
        c[name] = ch.drum(h, "kick", 1).drum(h, "clash").drum(h, "crash", -4).out(0)
        ring[name] = h + 0.4
    c["damage"] = new(0.7).chord(0, "growl", "B2 F3", 0.13, bright=-2).note(0, "bass", "B1", 0.38, 1).drum(0, "clash", -2).drum(0, "kick").drum(1.3 * s, "thud", -3).out(0)
    ring["damage"] = 0.22
    return c, ring
