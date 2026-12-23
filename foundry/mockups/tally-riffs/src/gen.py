#!/usr/bin/env python3
"""Tally riffs: guitar cues for the 2d12 roll tally. Round 3: h1 (Heroes: Grit), h2 (Heroes: Heavy), e (Enemies, longer endings). Round 2: h (Heroes). Round 1: a, b, c, d.

Run:  python3 src/gen.py [--work DIR] [--sets h1,h2,e]
Out:  sounds/<set>/<cue>.ogg  (step1..step6, bane, explode, tier1, tier2, tier3, crit, damage; all but a to d also crit2)

How the guitar is made:
  1. fluidsynth renders single clean-guitar notes (FluidR3_GM, programs 27 and 28), dry, once;
  2. every note is placed here by sample; pitch changes (second take, bends, slides, vibrato)
     are done by reading the recording faster or slower;
  3. all the strings of a chord go together into one amp model (two tanh stages at 8x
     oversampling, then a 4x12-like cabinet filter), so the chord intermodulates;
  4. each cue is played twice (the second time from the next semitone's recording, tuned
     down) and the two takes go left and right.
All the music is original. The work folder holds WAVs and caches and can be deleted.
"""
import argparse
import os
import struct
import subprocess
import tempfile
from multiprocessing import Pool

import numpy as np
import soundfile as sf
from scipy import signal

SR = 44100
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "sounds")
CUES = ["step1", "step2", "step3", "step4", "step5", "step6", "bane", "explode",
        "tier1", "tier2", "tier3", "crit", "damage"]
# Loudness asked of each cue (dB, K-weighted, loudest 400 ms): the same in every set.
TARGET = {"step": -26.0, "bane": -24.0, "explode": -20.0, "tier1": -21.0, "tier2": -17.0,
          "tier3": -14.0, "crit": -13.5, "damage": -17.0}
CEIL = {"step": 0.25, "bane": 0.30, "explode": 0.45, "tier1": 0.40, "tier2": 0.55,
        "tier3": 0.66, "crit": 0.66, "damage": 0.55}
GUITAR_ONLY = False     # --dry: no drums, bass or room (for measuring the guitar alone)

NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def n(name):
    """'F#2' -> MIDI number (C4 = 60)."""
    semi = NAMES[name[0]] + name.count("#") - name.count("b")
    return 12 * (int(name[-1]) + 1) + semi


def N(text):
    return tuple(n(w) for w in text.split())


# ---------------------------------------------------------------- filters

def gain(db):
    return 10.0 ** (db / 20.0)


def hp(x, f, order=2, sr=SR):
    return signal.sosfilt(signal.butter(order, f, "highpass", fs=sr, output="sos"), x, axis=0)


def lp(x, f, order=2, sr=SR):
    return signal.sosfilt(signal.butter(order, f, "lowpass", fs=sr, output="sos"), x, axis=0)


def bell(x, f, db, q=1.0, sr=SR):
    """Peaking EQ (the cookbook biquad)."""
    amp_ = 10.0 ** (db / 40.0)
    w = 2.0 * np.pi * f / sr
    al = np.sin(w) / (2.0 * q)
    b = np.array([1 + al * amp_, -2 * np.cos(w), 1 - al * amp_])
    a = np.array([1 + al / amp_, -2 * np.cos(w), 1 - al / amp_])
    return signal.lfilter(b / a[0], a / a[0], x, axis=0)


def k_weight(x):
    """ITU-R BS.1770 K-weighting, coefficients computed for 44.1 kHz."""
    f0, g, q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    k = np.tan(np.pi * f0 / SR)
    vh, vb = 10 ** (g / 20), (10 ** (g / 20)) ** 0.4996667741545416
    a0 = 1 + k / q + k * k
    b = np.array([(vh + vb * k / q + k * k), 2 * (k * k - vh), (vh - vb * k / q + k * k)]) / a0
    a = np.array([1, 2 * (k * k - 1) / a0, (1 - k / q + k * k) / a0])
    x = signal.lfilter(b, a, x, axis=0)
    f0, q = 38.13547087602444, 0.5003270373238773
    k = np.tan(np.pi * f0 / SR)
    a = np.array([1, 2 * (k * k - 1) / (1 + k / q + k * k), (1 - k / q + k * k) / (1 + k / q + k * k)])
    return signal.lfilter([1, -2, 1], a, x, axis=0)


def loudness(x):
    """Loudest 400 ms (the whole file when shorter), K-weighted, in dB (LUFS scale).
    A mono file counts as the same signal on both speakers."""
    y = k_weight(x if x.ndim == 2 else np.stack([x, x], axis=1))
    p = (y ** 2).sum(axis=1)
    w = int(0.4 * SR)
    if len(p) <= w:
        ms = p.mean()
    else:
        c = np.concatenate([[0.0], np.cumsum(p)])
        ms = ((c[w:] - c[:-w]) / w)[:: SR // 100].max()
    return -0.691 + 10 * np.log10(ms + 1e-20)


def true_peak(x):
    return float(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max())


def repitch(x, semis):
    """Tape-style pitch: read x at 2^(semis/12) speed. semis: a number, or one value per output sample."""
    if np.isscalar(semis):
        pos = np.arange(int((len(x) - 1) / 2 ** (semis / 12.0))) * 2 ** (semis / 12.0)
    else:
        speed = 2.0 ** (np.asarray(semis) / 12.0)
        pos = np.concatenate([[0.0], np.cumsum(speed)[:-1]])
        pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x)


def fade_tail(x, seconds):
    k = min(len(x), int(seconds * SR))
    if k > 1:
        shape = np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        x[-k:] *= shape if x.ndim == 1 else shape[:, None]
    return x


def room(x, level_db, decay=0.10, seed=3):
    """A short room: filtered noise that dies in about a quarter second."""
    k = int(0.5 * SR)
    t = np.arange(k) / SR
    ir = np.random.default_rng(seed).normal(0, 1, (k, 2)) * np.exp(-t / decay)[:, None]
    ir[: int(0.008 * SR)] = 0
    ir = lp(hp(ir, 350), 5000)
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    wet = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], axis=1)
    return x + wet * gain(level_db)


# ---------------------------------------------------------------- recorded notes

def _varlen(v):
    out = [v & 0x7F]
    while v > 0x7F:
        v >>= 7
        out.insert(0, (v & 0x7F) | 0x80)
    return bytes(out)


def midi_file(path, chan, prog, notes, vel, slot, hold):
    """One note per slot, on a 1 ms tick (500 ticks per quarter at 120 BPM)."""
    events = [(0, bytes([0xC0 | chan, prog]))]
    for i, note in enumerate(notes):
        on = 200 + int(i * slot * 1000)
        events += [(on, bytes([0x90 | chan, note, vel])), (on + int(hold * 1000), bytes([0x80 | chan, note, 0]))]
    events.sort(key=lambda e: e[0])
    body, now = b"", 0
    for tick, data in events:
        body += _varlen(tick - now) + data
        now = tick
    body += _varlen(int(slot * 1000)) + b"\xff\x2f\x00"
    with open(path, "wb") as fh:
        fh.write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 500) + b"MTrk" + struct.pack(">I", len(body)) + body)


class Bank:
    """The notes of one General MIDI program, each cut at its attack."""

    def __init__(self, work, name, chan, prog, notes, vel, slot, hold, stereo=False):
        notes = list(notes)
        cache = os.path.join(work, f"bank-{name}.npy")
        if not os.path.exists(cache):
            mid, wav = os.path.join(work, name + ".mid"), os.path.join(work, name + ".wav")
            midi_file(mid, chan, prog, notes, vel, slot, hold)
            subprocess.run(["fluidsynth", "-ni", "-g", "0.6", "-R", "0", "-C", "0", "-r", str(SR), "-O", "float",
                            "-T", "wav", "-F", wav, SF2, mid], check=True, capture_output=True)
            raw, sr = sf.read(wav, dtype="float32", always_2d=True)
            assert sr == SR
            os.remove(wav)
            os.remove(mid)
            if not stereo:
                raw = raw.mean(axis=1, keepdims=True)
            size = int(slot * SR)
            raw = np.concatenate([raw, np.zeros((size * (len(notes) + 1), raw.shape[1]), np.float32)])
            data = np.zeros((len(notes), size, raw.shape[1]), np.float32)
            for i in range(len(notes)):
                seg = raw[int(0.2 * SR) + i * size - 200:][:size]
                level = np.abs(seg).max(axis=1)
                start = max(0, int(np.argmax(level > 0.03 * level.max())) - 6)
                seg = seg[start:].copy()
                seg[:6] *= np.linspace(0, 1, 6)[:, None]
                seg[-1000:] *= np.linspace(1, 0, 1000)[:, None]
                data[i, : len(seg)] = seg
            np.save(cache, data / np.abs(data).max())
        data = np.load(cache)
        self.vel, self.stereo = vel, stereo
        self.note = {m: data[i] for i, m in enumerate(notes)}

    def get(self, note, vel):
        x = self.note[note].astype(np.float64) * (vel / self.vel) ** 1.5
        return x if self.stereo else x[:, 0]


def banks(work):
    return {
        "clean": Bank(work, "clean", 0, 27, range(36, 90), 116, 3.2, 2.9),
        "muted": Bank(work, "muted", 0, 28, range(36, 76), 116, 1.0, 0.6),
        "bass": Bank(work, "bass", 0, 34, range(24, 48), 116, 2.6, 2.2),
        "kit": Bank(work, "kit", 9, 0, [36, 38, 41, 49], 120, 2.6, 2.2, stereo=True),
    }


# ---------------------------------------------------------------- the amp

def amp(di, drive=30.0, tight=100.0, bite=1.5, cab=5000.0, dip=-3.5, presence=3.0, thump=2.5):
    """Tighten the lows, push the highs, clip twice at 8x the sample rate, then the cabinet."""
    x = hp(di, tight)
    x = lp(x + bite * hp(x, 700, 1), 6500, 1)
    up, sr8 = signal.resample_poly(x, 8, 1), SR * 8
    y = np.tanh(up * gain(drive) * 0.5)
    y = lp(hp(y, 60, 1, sr8), 8500, 1, sr8)
    y = np.tanh(2.8 * y + 0.1) - np.tanh(0.1)
    y = signal.resample_poly(y, 1, 8)
    y = hp(y, 80)
    y = bell(y, 120, thump, 1.2)
    y = bell(y, 420, dip, 1.0)
    y = bell(y, 2400, presence, 1.3)
    return lp(lp(y, cab, 4), cab * 1.5, 2)


def ev(t, dur, notes, mute=False, vel=116, strum=3.0, up=False, bend=None, tau=None, level=1.0, pinch=0.0):
    """One stroke of the pick. t, dur in seconds; bend: f(seconds) -> semitones; pinch: level of the octave-up squeal."""
    return dict(t=t, dur=dur, notes=notes if isinstance(notes, tuple) else (notes,), mute=mute, vel=vel, strum=strum,
                up=up, bend=bend, tau=tau, level=level, pinch=pinch)


class Rig:
    def __init__(self, bank, seed, tone, lead=None, room_db=-22.0, spread=0.22):
        self.b, self.rng = bank, np.random.default_rng(seed)
        self.tone, self.lead_tone, self.room_db, self.spread = tone, lead or tone, room_db, spread

    def string(self, note, vel, dur, mute, take, cents, bend):
        """One string: its recording, re-pitched. Take 1 reads the next semitone's recording slowed down."""
        src = self.b["clean"].get(note + take, vel)
        if mute:
            # Palm mute: the open string, darker and dying fast, plus the muted recording's thud.
            # (The muted recording alone falls under the amp's clipping after 20 ms and stops sounding driven.)
            k = int(0.9 * SR)
            src = 0.9 * lp(src[:k], 1700, 1) * np.exp(-np.arange(k) / SR / 0.11) + 0.6 * self.b["muted"].get(note + take, vel)[:k]
        want = int((dur + 0.03) * SR)
        base = -take + cents / 100.0
        if bend is None:
            x = repitch(src[: int(want * 1.2) + 64], base)
        else:
            x = repitch(src, base + bend(np.arange(want) / SR))
        x = np.concatenate([x, np.zeros(max(0, want - len(x)))])[:want]
        return fade_tail(x, 0.03)

    def take(self, events, total, take, cents, tone):
        size = int(total * SR)
        di = np.zeros(size + SR)
        for e in events:
            order = e["notes"][::-1] if e["up"] else e["notes"]
            for k, note in enumerate(order):
                at = int((e["t"] + k * (e["strum"] + self.rng.normal(0, 0.3)) / 1000.0) * SR)
                vel = int(np.clip(e["vel"] + self.rng.normal(0, 3), 40, 127))
                jit = cents + self.rng.normal(0, 1.2)
                x = self.string(note, vel, e["dur"], e["mute"], take, jit, e["bend"])
                if e["pinch"]:
                    x += e["pinch"] * self.string(note + 12, vel, e["dur"], False, take, jit, e["bend"])
                    x += 0.6 * e["pinch"] * self.string(note + 19, vel, e["dur"], False, take, jit, e["bend"])
                weight = (1.2 if e["mute"] else 1.0 if note == min(e["notes"]) else 0.8) * e["level"]
                di[at: at + len(x)] += 0.3 * weight * x[: len(di) - at]
        y = amp(di, **tone)[:size]
        # The clipping flattens every note, so each stroke gets its shape back here.
        shape = np.ones(size)
        starts = sorted(set(int(e["t"] * SR) for e in events)) + [size]
        for e in events:
            a = int(e["t"] * SR)
            b = starts[starts.index(a) + 1]
            tau = e["tau"] or (0.07 if e["mute"] else 1.5)
            t = np.arange(b - a) / SR
            shape[a:b] = np.exp(-t / tau) * (1 + 0.5 * np.exp(-t / 0.004))     # the pick, then the decay
            if a > 0:
                shape[a - 130: a] *= np.linspace(1, 0.35, 130)
        return y * shape

    def wide(self, events, total, tone=None):
        """Two takes, one on each side."""
        tone = tone or self.tone
        a = self.take(events, total, 0, -4.0, tone)
        b = self.take(events, total, 1, 4.0, dict(tone, drive=tone["drive"] - 1.0))
        return np.stack([a + self.spread * b, b + self.spread * a], axis=1)

    def one(self, events, total, tone=None, take=0, pan=None, cents=0.0):
        """One take: mono, or placed with pan (-1 left, 1 right)."""
        y = self.take(events, total, take, cents, tone or self.tone)
        if pan is None:
            return y
        ang = (pan + 1) * np.pi / 4
        return np.stack([y * np.cos(ang), y * np.sin(ang)], axis=1) * np.sqrt(2)

    def bass(self, notes, total):
        """notes: (seconds, MIDI note, seconds held)."""
        out = np.zeros(int(total * SR))
        for t, note, dur in notes:
            x = fade_tail(self.b["bass"].get(note, 118)[: int(dur * SR)].copy(), 0.04)
            a = int(t * SR)
            out[a: a + len(x)] += x[: len(out) - a]
        if GUITAR_ONLY:
            return np.zeros((len(out), 2))
        out = bell(np.tanh(hp(out, 35) * 5.0) / 5.0, 500, -4.0, 0.8)
        return np.repeat(lp(out, 1400)[:, None], 2, axis=1)

    def drums(self, hits, total):
        """hits: (seconds, 'k' kick | 's' snare | 't' low tom | 'c' crash, velocity)."""
        key = {"k": 36, "s": 38, "t": 41, "c": 49}
        out = np.zeros((int(total * SR), 2))
        for t, what, vel in hits:
            x = self.b["kit"].get(key[what], vel)
            if what == "c":
                x = lp(hp(x, 450), 10000) * 0.4
            a = int(t * SR)
            out[a: a + len(x)] += x[: len(out) - a]
        return np.tanh(out * 4.0) / 4.0 * (0.0 if GUITAR_ONLY else 1.0)


def mix(rig, total, guitar, extra=(), wet=True):
    """Guitar at full level, the rest under it, a little room."""
    size = int(total * SR)
    out = np.zeros((size, 2))
    for layer, level_db in [(guitar, 0.0), *extra]:
        if not layer.any():
            continue
        match = np.sqrt((guitar ** 2).mean()) / np.sqrt((layer ** 2).mean())
        out[: len(layer)] += layer[:size] * (1.0 if layer is guitar else match * gain(level_db))
    return room(out, rig.room_db) if wet and not GUITAR_ONLY else out


def vib(depth, rate=5.4, after=0.25, grow=0.5):
    """Vibrato that comes in after a moment, as a hand does it."""
    return lambda t: depth * np.clip((t - after) / grow, 0, 1) * np.sin(2 * np.pi * rate * t)


def glide(from_semis, seconds, then=None):
    """Slide or bend from an offset to the note, then hold (and maybe vibrato)."""
    def f(t):
        y = from_semis * (1 - np.clip(t / seconds, 0, 1)) ** 2
        return y + (then(t - seconds) if then else 0)
    return f


def fall(semis, seconds):
    return lambda t: -semis * np.clip(t / seconds, 0, 1) ** 1.3


# ---------------------------------------------------------------- the four sets

def steps(rig, notes, mute, dur, tau, tone=None, tune=()):
    """tune: cents added per step, where a short muted note measures off its pitch."""
    return {f"step{i + 1}": rig.one([ev(0, dur, note, mute=mute, vel=108, tau=tau)], dur + 0.06, tone, cents=tune[i] if tune else 0.0)
            for i, note in enumerate(notes)}


def set_a(bank):
    """Drop D chug. D minor, 170 BPM sixteenths, high gain, palm mutes."""
    tone = dict(drive=31.0, tight=110.0, bite=1.6, cab=5000.0, dip=-4.0, presence=3.0, thump=3.0)
    dull = dict(tone, drive=26.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 11, tone, room_db=-24.0)
    s = 60.0 / 170 / 4
    D5, F5, G5, Ab5 = N("D2 A2 D3"), N("F2 C3 F3"), N("G2 D3 G3"), N("Ab2 Eb3 Ab3")
    big = N("D2 A2 D3 A3 D4")
    c = steps(r, N("D2 F2 G2 A2 C3 D3"), True, 0.13, 0.055, dict(tone, tight=170.0, bite=2.4, thump=0.0))
    c["bane"] = r.one([ev(0, 0.26, n("D3"), mute=True, vel=100, bend=fall(5, 0.22), tau=0.08)], 0.3, dull)
    c["explode"] = mix(r, 0.52, r.wide([ev(0, 0.5, n("A3"), bend=glide(-3, 0.07, vib(0.35, 6.5, 0.05, 0.2)), pinch=0.7, tau=0.5)], 0.52))
    c["tier1"] = mix(r, 0.5, r.wide([ev(0, 0.46, N("D3 A3"), vel=104, bend=fall(3, 0.42), tau=0.17)], 0.5, dull))
    c["tier2"] = mix(r, 0.82, r.wide([ev(0, 0.8, D5, tau=0.6)], 0.82), [(r.drums([(0, "k", 110)], 0.82), -9)])
    c["tier3"] = mix(r, 1.25, r.wide([ev(0, 1.23, big, vel=124, strum=4, bend=vib(0.12, 5.0, 0.4, 0.6), tau=1.3)], 1.25),
                     [(r.drums([(0, "k", 124), (0, "c", 112)], 1.25), -7), (r.bass([(0, n("D1"), 1.1)], 1.25), -8)])
    riff = [ev(0, 2 * s, D5, vel=122), ev(2 * s, s, n("D2"), mute=True), ev(3 * s, s, n("D2"), mute=True),
            ev(4 * s, 2 * s, F5), ev(6 * s, s, n("D2"), mute=True), ev(7 * s, s, n("D2"), mute=True),
            ev(8 * s, 2 * s, G5), ev(10 * s, s, Ab5), ev(11 * s, s, G5), ev(12 * s, 2 * s, F5),
            ev(14 * s, s, n("D2"), mute=True), ev(15 * s, s, n("D2"), mute=True),
            ev(16 * s, 0.95, big, vel=124, strum=4, bend=vib(0.12, 5.0, 0.3, 0.5), tau=1.1)]
    T = 16 * s + 0.97
    kit = [(0, "k", 120), (0, "c", 100), (4 * s, "k", 112), (8 * s, "s", 116), (10 * s, "k", 108), (12 * s, "s", 116),
           (14 * s, "k", 108), (15 * s, "k", 108), (16 * s, "k", 124), (16 * s, "c", 116)]
    low = [(0, n("D1"), 3.8 * s), (4 * s, n("F1"), 3.8 * s), (8 * s, n("G1"), 2 * s), (10 * s, n("Ab1"), s), (11 * s, n("G1"), s),
           (12 * s, n("F1"), 3.8 * s), (16 * s, n("D1"), 0.9)]
    c["crit"] = mix(r, T, r.wide(riff, T), [(r.drums(kit, T), -7), (r.bass(low, T), -8)])
    c["damage"] = mix(r, 0.5, r.wide([ev(0, 0.15, D5, vel=122, tau=0.3), ev(0.17, 0.3, N("D2 A2"), mute=True, tau=0.09)], 0.5),
                      [(r.drums([(0, "k", 116)], 0.5), -8)])
    return c


def set_b(bank):
    """Hero lead. E minor, standard tuning, 150 BPM: C5, D5, E5 under two lead guitars in thirds."""
    tone = dict(drive=28.0, tight=100.0, bite=1.4, cab=5200.0, dip=-3.0, presence=3.0, thump=2.0)
    lead = dict(drive=30.0, tight=220.0, bite=1.0, cab=4600.0, dip=-1.0, presence=4.0, thump=0.0)
    dull = dict(tone, drive=24.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 23, tone, lead, room_db=-19.0)
    s = 60.0 / 150 / 4
    C5, D5, E5 = N("C3 G3 C4"), N("D3 A3 D4"), N("E2 B2 E3")
    big = N("E2 B2 E3 B3 E4")
    sing = vib(0.3, 5.6, 0.18, 0.35)

    def two(total, hi, lo):
        return r.one(hi, total, lead, 0, 0.4) + 0.8 * r.one(lo, total, lead, 1, -0.4)

    c = steps(r, N("E4 G4 A4 B4 D5 E5"), False, 0.12, 0.06, dict(lead, cab=3800.0, presence=2.0))
    c["bane"] = r.one([ev(0, 0.28, n("B3"), mute=True, vel=100, bend=fall(4, 0.24), tau=0.09)], 0.32, dull)
    c["explode"] = mix(r, 0.56, r.one([ev(0, 0.54, n("E5"), bend=glide(-2, 0.11, vib(0.4, 6.2, 0.04, 0.2)), tau=0.6)], 0.56, lead, 0, 0.0))
    c["tier1"] = mix(r, 0.5, r.wide([ev(0, 0.46, N("E3 B3"), vel=104, bend=fall(3, 0.42), tau=0.17)], 0.5, dull))
    c["tier2"] = mix(r, 0.85, r.wide([ev(0, 0.83, E5, tau=0.6)], 0.85),
                     [(r.one([ev(0, 0.83, n("B4"), bend=sing, tau=0.7)], 0.85, lead, 0, 0.0), -7), (r.drums([(0, "k", 108)], 0.85), -10)])
    c["tier3"] = mix(r, 1.3, r.wide([ev(0, 1.28, big, vel=124, strum=4, tau=1.3)], 1.3),
                     [(two(1.3, [ev(0, 1.28, n("G5"), bend=glide(-2, 0.09, sing), tau=1.4)], [ev(0, 1.28, n("E5"), bend=sing, tau=1.4)]), -4),
                      (r.drums([(0, "k", 122), (0, "c", 112)], 1.3), -8), (r.bass([(0, n("E1"), 1.15)], 1.3), -8)])
    T = 8 * s + 1.55
    chords = [ev(0, 4 * s, C5, vel=120, tau=0.8), ev(4 * s, 4 * s, D5, vel=120, tau=0.8),
              ev(8 * s, 1.5, big, vel=124, strum=4, tau=1.5)]
    run = lambda notes, last: [ev(i * s, s, n(w), tau=0.25) for i, w in enumerate(notes.split())] + \
        [ev(8 * s, 1.5, n(last), bend=glide(-1, 0.07, sing), tau=1.6)]
    leads = two(T, run("G4 C5 E5 G5 A4 D5 F#5 A5", "B5"), run("E4 G4 C5 E5 F#4 A4 D5 F#5", "G5"))
    kit = [(0, "k", 118), (0, "c", 96), (2 * s, "k", 100), (4 * s, "s", 114), (6 * s, "s", 104), (7 * s, "s", 110),
           (8 * s, "k", 124), (8 * s, "c", 116)]
    low = [(0, n("C2"), 3.8 * s), (4 * s, n("D2"), 3.8 * s), (8 * s, n("E1"), 1.4)]
    c["crit"] = mix(r, T, r.wide(chords, T), [(leads, -3), (r.drums(kit, T), -8), (r.bass(low, T), -8)])
    c["damage"] = mix(r, 0.5, r.wide([ev(0, 0.2, E5, vel=122, tau=0.3), ev(0.22, 0.26, n("E2"), mute=True, tau=0.09)], 0.5),
                      [(r.one([ev(0, 0.42, n("E4"), bend=glide(-2, 0.06), tau=0.2)], 0.5, lead, 0, 0.0), -7), (r.drums([(0, "k", 114)], 0.5), -9)])
    return c


def set_c(bank):
    """Dark ops. Tuned down to C, slow, single notes, the flat second and the tritone, one low drum."""
    tone = dict(drive=30.0, tight=95.0, bite=1.4, cab=4200.0, dip=-4.5, presence=2.5, thump=3.5)
    thin = dict(tone, tight=200.0, cab=3600.0, thump=0.0)
    dull = dict(tone, drive=26.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 37, tone, room_db=-15.0)
    s = 60.0 / 112 / 4
    C5, Db5 = N("C2 G2 C3"), N("Db2 Ab2 Db3")
    big = N("C2 G2 C3 G3")
    slow = vib(0.18, 4.4, 0.35, 0.6)
    c = steps(r, N("C3 Db3 Eb3 F#3 G3 Bb3"), True, 0.14, 0.06, thin)
    c["bane"] = r.one([ev(0, 0.3, n("F#2"), mute=True, vel=100, bend=fall(6, 0.26), tau=0.1)], 0.34, dull)
    c["explode"] = mix(r, 0.6, r.wide([ev(0, 0.58, n("C4"), bend=glide(-1, 0.16, vib(0.45, 5.0, 0.02, 0.25)), pinch=0.5, tau=0.6)], 0.6, thin))
    c["tier1"] = mix(r, 0.55, r.wide([ev(0, 0.5, N("C3 F#3"), vel=104, bend=fall(3, 0.45), tau=0.19)], 0.55, dull))
    c["tier2"] = mix(r, 0.85, r.wide([ev(0, 0.83, C5, tau=0.55)], 0.85), [(r.drums([(0, "t", 100)], 0.85), -12)])
    c["tier3"] = mix(r, 1.3, r.wide([ev(0, 1.28, big, vel=124, strum=5, bend=slow, tau=1.2)], 1.3),
                     [(r.one([ev(0, 1.28, n("G4"), bend=glide(-1, 0.3, slow), tau=1.0)], 1.3, thin, 1, 0.0), -8),
                      (r.drums([(0, "t", 122), (0, "k", 116)], 1.3), -8), (r.bass([(0, n("C1"), 1.15)], 1.3), -7)])
    T = 12 * s + 0.95
    riff = [ev(0, 3 * s, C5, vel=122, tau=0.5), ev(3 * s, s, n("C2"), mute=True),
            ev(4 * s, 2 * s, n("Eb2"), tau=0.5), ev(6 * s, 2 * s, n("F#2"), tau=0.5),
            ev(8 * s, s, n("G2"), tau=0.4), ev(9 * s, s, n("C2"), mute=True),
            ev(10 * s, 2 * s, Db5, vel=120, tau=0.5),
            ev(12 * s, 0.93, big, vel=124, strum=5, bend=slow, tau=1.0)]
    kit = [(0, "t", 120), (0, "k", 112), (10 * s, "t", 104), (12 * s, "t", 124), (12 * s, "k", 118)]
    low = [(0, n("C1"), 3.6 * s), (4 * s, n("Eb1"), 1.9 * s), (6 * s, n("F#1"), 1.9 * s), (8 * s, n("G1"), 1.8 * s),
           (10 * s, n("Db1"), 1.9 * s), (12 * s, n("C1"), 0.9)]
    c["crit"] = mix(r, T, r.wide(riff, T), [(r.drums(kit, T), -9), (r.bass(low, T), -7)])
    c["damage"] = mix(r, 0.5, r.wide([ev(0, 0.16, N("C2 G2"), vel=124, tau=0.3), ev(0.18, 0.3, n("C2"), mute=True, tau=0.1)], 0.5), [(r.drums([(0, "t", 112)], 0.5), -9)])
    return c


def set_d(bank):
    """Garage. G major, standard tuning, 138 BPM, light crunch, open chords strummed string by string."""
    tone = dict(drive=15.0, tight=85.0, bite=0.9, cab=5600.0, dip=-2.0, presence=2.5, thump=1.5)
    dull = dict(tone, drive=14.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 53, tone, room_db=-17.0, spread=0.3)
    s = 60.0 / 138 / 4
    G, Cc, Dd = N("G2 B2 D3 G3 B3 G4"), N("C3 E3 G3 C4 E4"), N("D3 A3 D4 F#4")
    top = N("G3 B3 G4")
    c = steps(r, N("G3 A3 B3 D4 E4 G4"), False, 0.12, 0.065, dict(tone, cab=4200.0))
    c["bane"] = r.one([ev(0, 0.28, n("B2"), mute=True, vel=100, bend=fall(4, 0.24), tau=0.09)], 0.32, dull)
    c["explode"] = mix(r, 0.55, r.wide([ev(0, 0.53, N("D4 G4"), strum=1.5, bend=glide(-2, 0.1), tau=0.45)], 0.55))
    c["tier1"] = mix(r, 0.5, r.wide([ev(0, 0.46, N("G2 D3 G3"), vel=104, strum=7, bend=fall(2, 0.42), tau=0.17)], 0.5, dull))
    c["tier2"] = mix(r, 0.85, r.wide([ev(0, 0.83, G, strum=8, tau=0.6)], 0.85), [(r.drums([(0, "k", 104)], 0.85), -11)])
    c["tier3"] = mix(r, 1.3, r.wide([ev(0, 3 * s, G, vel=124, strum=10, tau=0.9), ev(3 * s, 1.28 - 3 * s, top, vel=118, strum=6, up=True, tau=1.2)], 1.3),
                     [(r.drums([(0, "k", 120), (0, "c", 110), (3 * s, "s", 100)], 1.3), -9), (r.bass([(0, n("G1"), 1.15)], 1.3), -9)])
    T = 12 * s + 1.0
    riff = [ev(0, 3 * s, Dd, vel=122, strum=7, tau=0.6), ev(3 * s, s, Dd[1:], strum=5, up=True, tau=0.3),
            ev(4 * s, 3 * s, Cc, vel=122, strum=7, tau=0.6), ev(7 * s, s, Cc[2:], strum=5, up=True, tau=0.3),
            ev(8 * s, 2 * s, G, vel=120, strum=7, tau=0.5),
            ev(10 * s, s, N("G2 D3 G3"), mute=True, strum=4), ev(11 * s, s, N("G2 D3 G3"), mute=True, strum=4, up=True),
            ev(12 * s, 0.98, G, vel=126, strum=11, tau=1.2)]
    kit = [(0, "k", 116), (0, "c", 92), (4 * s, "s", 112), (8 * s, "k", 112), (10 * s, "s", 100), (11 * s, "s", 108),
           (12 * s, "k", 122), (12 * s, "c", 114)]
    low = [(0, n("D2"), 3.6 * s), (4 * s, n("C2"), 3.6 * s), (8 * s, n("G1"), 3.6 * s), (12 * s, n("G1"), 0.95)]
    c["crit"] = mix(r, T, r.wide(riff, T), [(r.drums(kit, T), -9), (r.bass(low, T), -9)])
    c["damage"] = mix(r, 0.5, r.wide([ev(0, 0.2, N("G2 D3 G3"), vel=122, strum=5, tau=0.3), ev(0.22, 0.26, N("G2 D3"), mute=True, strum=4, up=True, tau=0.09)], 0.5),
                      [(r.drums([(0, "k", 112)], 0.5), -10)])
    return c


def set_h(bank):
    """Heroes. D on the low D string, 160 BPM: chugs and power chords under a lead. The motif is the cell
    A D E F# (fifth, root, second, major third); the Critical carries it up through Bb and C and lands on D major."""
    tone = dict(drive=31.0, tight=110.0, bite=1.6, cab=5000.0, dip=-4.0, presence=3.0, thump=3.0)
    lead = dict(drive=30.0, tight=220.0, bite=1.0, cab=4600.0, dip=-1.0, presence=4.0, thump=0.0)
    dull = dict(tone, drive=26.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 71, tone, lead, room_db=-21.0)
    s = 60.0 / 160 / 4
    D5, C5, Bb5 = N("D2 A2 D3"), N("C3 G3 C4"), N("Bb2 F3 Bb3")
    big = N("D2 A2 D3 A3 D4")
    sing = vib(0.3, 5.6, 0.18, 0.35)
    chug = lambda k: ev(k * s, s, n("D2"), mute=True)

    def line(total, notes, last, hold, pan, take, start=0):
        """Sixteenth notes, then the held last note (it slides in from a tone below and sings)."""
        evs = [ev((start + i) * s, s, n(w), tau=0.25) for i, w in enumerate(notes.split())]
        at = (start + len(evs)) * s
        return r.one(evs + [ev(at, hold, n(last), bend=glide(-2, 0.07, sing), tau=1.6)], total, lead, take, pan)

    c = steps(r, N("D3 E3 F#3 A3 B3 D4"), True, 0.13, 0.055, dict(tone, tight=260.0, bite=3.2, thump=0.0, presence=4.0))
    c["bane"] = r.one([ev(0, 0.26, n("A3"), vel=100, bend=fall(5, 0.22), tau=0.09)], 0.3, dull)
    c["explode"] = mix(r, 0.52, r.wide([ev(0, 0.5, n("D4"), bend=glide(-3, 0.07, vib(0.35, 6.5, 0.05, 0.2)), pinch=0.7, tau=0.5)], 0.52))
    c["tier1"] = mix(r, 0.5, r.wide([ev(0, 0.46, N("D3 A3"), vel=104, bend=fall(3, 0.42), tau=0.17)], 0.5, dull))
    # Tier 2: the chord, and the motif's first two notes (A, D).
    c["tier2"] = mix(r, 0.85, r.wide([ev(0, 0.83, D5, tau=0.6)], 0.85),
                     [(line(0.85, "A4", "D5", 0.83 - s, 0.0, 0), -5), (r.drums([(0, "k", 110)], 0.85), -9)])
    # Tier 3: the whole cell, A D E F#, the F# held with an A above it.
    T = 3 * s + 1.05
    c["tier3"] = mix(r, T, r.wide([ev(0, 2 * s, D5, vel=124), chug(2), ev(3 * s, 1.03, big, vel=124, strum=4, tau=1.3)], T),
                     [(line(T, "A4 D5 E5", "F#5", 1.03, 0.35, 0) + 0.8 * r.one([ev(3 * s, 1.03, n("A5"), bend=sing, tau=1.6)], T, lead, 1, -0.35), -2),
                      (r.drums([(0, "k", 122), (0, "c", 104), (3 * s, "k", 124), (3 * s, "c", 112)], T), -8),
                      (r.bass([(0, n("D1"), 2.8 * s), (3 * s, n("D1"), 0.95)], T), -8)])
    # Critical 1: the cell on Bb, on C, then D major. Critical 2: the cell on D, an answer over C, then the high D.
    T = 8 * s + 1.2
    ring = ev(8 * s, 1.18, big, vel=124, strum=4, bend=vib(0.1, 5.0, 0.4, 0.5), tau=1.2)
    kit = [(0, "k", 120), (0, "c", 100), (2 * s, "k", 104), (4 * s, "s", 116), (6 * s, "s", 104), (7 * s, "s", 112), (8 * s, "k", 124), (8 * s, "c", 116)]
    riff = [ev(0, 2 * s, Bb5, vel=122), chug(2), chug(3), ev(4 * s, 2 * s, C5, vel=122), chug(6), chug(7), ring]
    leads = line(T, "F4 Bb4 C5 D5 G4 C5 D5 E5", "F#5", 1.18, 0.35, 0) + 0.8 * line(T, "D4 F4 A4 Bb4 E4 G4 B4 C5", "A5", 1.18, -0.35, 1)
    low = [(0, n("Bb1"), 3.8 * s), (4 * s, n("C2"), 3.8 * s), (8 * s, n("D1"), 1.1)]
    c["crit"] = mix(r, T, r.wide(riff, T), [(leads, -2), (r.drums(kit, T), -8), (r.bass(low, T), -8)])
    riff = [ev(0, 2 * s, D5, vel=122), chug(2), chug(3), ev(4 * s, 2 * s, C5, vel=122), chug(6), chug(7), ring]
    leads = line(T, "A4 D5 E5 F#5 G5 E5 F#5 A5", "D6", 1.18, 0.35, 0) + 0.8 * line(T, "F#4 A4 C#5 D5 E5 C5 D5 F#5", "A5", 1.18, -0.35, 1)
    low = [(0, n("D1"), 3.8 * s), (4 * s, n("C2"), 3.8 * s), (8 * s, n("D1"), 1.1)]
    c["crit2"] = mix(r, T, r.wide(riff, T), [(leads, -2), (r.drums(kit, T), -8), (r.bass(low, T), -8)])
    c["damage"] = mix(r, 0.5, r.wide([ev(0, 0.15, D5, vel=122, tau=0.3), ev(0.17, 0.3, N("D2 A2"), mute=True, tau=0.09)], 0.5),
                      [(r.drums([(0, "k", 116)], 0.5), -8)])
    return c


def set_e(bank):
    """Enemies. Tuned down to C, 120 BPM, dark cabinet, one low drum. The Heroes' cell bent out of shape:
    G C Db Eb (fifth, root, flat second, minor third), in a thin lead that ends on the tritone and stays there."""
    tone = dict(drive=30.0, tight=95.0, bite=1.4, cab=4200.0, dip=-4.5, presence=2.5, thump=3.5)
    thin = dict(tone, tight=200.0, cab=3600.0, thump=0.0)
    wire = dict(drive=27.0, tight=320.0, bite=1.0, cab=3800.0, dip=0.0, presence=3.0, thump=0.0)
    dull = dict(tone, drive=26.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 89, tone, wire, room_db=-15.0)
    s = 60.0 / 120 / 4
    C5, Db5, Ab5, Gb5 = N("C2 G2 C3"), N("Db2 Ab2 Db3"), N("Ab2 Eb3 Ab3"), N("F#2 C#3 F#3")
    big = N("C2 G2 C3 G3")
    slow = vib(0.18, 4.4, 0.35, 0.6)
    wail = vib(0.45, 4.8, 0.15, 0.5)          # wide and slow: it never settles

    def line(total, notes, last, hold, pan, take, start=0, sour=-1):
        """Sixteenth notes, then the last note: it comes up from a semitone below and wails."""
        evs = [ev((start + i) * s, s, n(w), tau=0.3) for i, w in enumerate(notes.split())]
        at = (start + len(evs)) * s
        return r.one(evs + [ev(at, hold, n(last), bend=glide(sour, 0.25, wail), tau=1.4)], total, wire, take, pan)

    c = steps(r, N("C3 Db3 Eb3 F#3 G3 Bb3"), True, 0.14, 0.06, dict(thin, tight=260.0, bite=2.6, presence=3.5))
    c["bane"] = r.one([ev(0, 0.3, n("F#3"), vel=100, bend=fall(6, 0.26), tau=0.1)], 0.34, dull)
    c["explode"] = mix(r, 0.75, r.wide([ev(0, 0.73, n("C4"), bend=glide(-1, 0.16, vib(0.45, 5.0, 0.02, 0.25)), pinch=0.5, tau=0.6)], 0.75, thin))
    c["tier1"] = mix(r, 0.55, r.wide([ev(0, 0.5, N("C3 F#3"), vel=104, bend=fall(3, 0.45), tau=0.19)], 0.55, dull))
    c["tier2"] = mix(r, 1.1, r.wide([ev(0, 1.08, C5, bend=slow, tau=0.55)], 1.1), [(r.drums([(0, "t", 104)], 1.1), -11)])
    # Tier 3: the chord, then the lead answers with G C and hangs on Db.
    T = 2.0
    c["tier3"] = mix(r, T, r.wide([ev(0, T - 0.02, big, vel=124, strum=5, bend=slow, tau=1.2)], T),
                     [(line(T, "G4 C5", "Db5", T - 0.02 - 4 * s, 0.3, 0, start=2), -6),
                      (r.drums([(0, "t", 122), (0, "k", 116)], T), -8), (r.bass([(0, n("C1"), 1.85)], T), -7)])
    # Critical 1: C, a muted C, the tritone, Db, back to C; the lead climbs G C Db Eb F and holds F# with an A over it.
    T = 8 * s + 1.55
    ring = ev(8 * s, 1.53, big, vel=124, strum=5, bend=slow, tau=1.0)
    riff = [ev(0, 3 * s, C5, vel=122, tau=0.5), ev(3 * s, s, n("C2"), mute=True), ev(4 * s, 2 * s, n("F#2"), tau=0.5),
            ev(6 * s, 2 * s, Db5, vel=120, tau=0.5), ring]
    leads = line(T, "G4 C5 Db5 Eb5 F5 F5", "F#5", 1.53, 0.35, 0, start=2) + 0.8 * r.one([ev(8 * s, 1.53, n("A5"), bend=glide(-1, 0.4, wail), tau=1.4)], T, wire, 1, -0.35)
    kit = [(0, "t", 120), (0, "k", 112), (6 * s, "t", 104), (8 * s, "t", 124), (8 * s, "k", 118)]
    low = [(0, n("C1"), 3.6 * s), (4 * s, n("F#1"), 1.9 * s), (6 * s, n("Db1"), 1.9 * s), (8 * s, n("C1"), 1.45)]
    c["crit"] = mix(r, T, r.wide(riff, T), [(leads, -6), (r.drums(kit, T), -9), (r.bass(low, T), -7)])
    # Critical 2: C, Ab, the tritone chord, C; two leads in thirds come down the harmonic minor and stop a tritone apart (Db under G).
    riff = [ev(0, 4 * s, C5, vel=122, tau=0.6), ev(4 * s, 2 * s, Ab5, vel=120, tau=0.5), ev(6 * s, s, Gb5, vel=120, tau=0.4),
            ev(7 * s, s, n("C2"), mute=True), ring]
    leads = line(T, "Eb5 D5 C5 B4 C5 C5 D5 D5", "G5", 1.53, 0.35, 0) + 0.8 * line(T, "C5 B4 Ab4 G4 Ab4 Ab4 B4 B4", "Db5", 1.53, -0.35, 1)
    kit = [(0, "t", 120), (0, "k", 112), (4 * s, "t", 100), (6 * s, "t", 108), (8 * s, "t", 124), (8 * s, "k", 118)]
    low = [(0, n("C1"), 3.6 * s), (4 * s, n("Ab1"), 1.9 * s), (6 * s, n("F#1"), 1.9 * s), (8 * s, n("C1"), 1.45)]
    c["crit2"] = mix(r, T, r.wide(riff, T), [(leads, -6), (r.drums(kit, T), -9), (r.bass(low, T), -7)])
    c["damage"] = mix(r, 0.6, r.wide([ev(0, 0.16, N("C2 G2"), vel=124, tau=0.3), ev(0.18, 0.4, n("C2"), mute=True, tau=0.1)], 0.6), [(r.drums([(0, "t", 112)], 0.6), -9)])
    c["_ring"] = dict(explode=0.25, tier2=0.3, tier3=4 * s + 0.35, crit=8 * s + 0.35, crit2=8 * s + 0.35, damage=0.2)
    return c


def set_h1(bank):
    """Heroes: Grit. D natural minor on the low D string, 160 BPM. Power chords only, no major third anywhere.
    The motif is A D E F, played an octave under round 2's lead (A3 to A4), by two guitars in unison; it comes home to D."""
    tone = dict(drive=31.0, tight=105.0, bite=1.6, cab=5000.0, dip=-4.0, presence=3.0, thump=7.0)
    lead = dict(drive=30.0, tight=130.0, bite=1.0, cab=4200.0, dip=-1.5, presence=2.5, thump=1.5)
    dull = dict(tone, drive=26.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 101, tone, lead, room_db=-22.0)
    s = 60.0 / 160 / 4
    D5, F5, C5, Bb5 = N("D2 A2 D3"), N("F2 C3 F3"), N("C3 G3"), N("Bb2 F3")
    big = N("D2 A2 D3 A3")
    sing = vib(0.2, 5.2, 0.2, 0.4)
    chug = lambda k: ev(k * s, s, n("D2"), mute=True)

    def line(total, notes, last, hold, under=None):
        """Sixteenth notes by two guitars in unison, then the held last note (slid in from a tone below).
        under: the second guitar's last note, when it holds another one."""
        out = 0
        for take, pan, end in ((0, 0.3, last), (1, -0.3, under or last)):
            evs = [ev(i * s, s, n(w), tau=0.3) for i, w in enumerate(notes.split())]
            evs.append(ev(len(evs) * s, hold, n(end), bend=glide(-2, 0.07, sing), tau=1.6))
            out = out + (1.0 if take == 0 else 0.85) * r.one(evs, total, lead, take, pan)
        return out

    c = steps(r, N("D2 F2 G2 A2 C3 D3"), True, 0.13, 0.055, dict(tone, tight=330.0, bite=4.2, thump=0.0, presence=4.5), (0, -4, -10, 0, 0, -8))
    c["bane"] = r.one([ev(0, 0.26, n("D3"), vel=100, bend=fall(5, 0.22), tau=0.09)], 0.3, dull)
    c["explode"] = mix(r, 0.7, r.wide([ev(0, 0.68, N("D3 A3"), vel=122, bend=glide(-2, 0.08), tau=0.4)], 0.7), [(r.drums([(0, "k", 108)], 0.7), -10)])
    c["tier1"] = mix(r, 0.5, r.wide([ev(0, 0.46, N("D3 A3"), vel=104, bend=fall(3, 0.42), tau=0.17)], 0.5, dull))
    # Tier 2: the chord, and the motif's first two notes (A, D).
    c["tier2"] = mix(r, 1.1, r.wide([ev(0, 1.08, D5, tau=0.6)], 1.1),
                     [(line(1.1, "A3", "D4", 1.08 - s), -5), (r.drums([(0, "k", 112)], 1.1), -9), (r.bass([(0, n("D1"), 1.0)], 1.1), -4)])
    # Tier 3: A D E F over the chord and two chugs, then home: the low D chord, the lead on D with A under it.
    T = 4 * s + 1.6
    c["tier3"] = mix(r, T, r.wide([ev(0, 2 * s, D5, vel=124), chug(2), chug(3), ev(4 * s, 1.58, big, vel=124, strum=4, tau=1.3)], T),
                     [(line(T, "A3 D4 E4 F4", "D4", 1.58, "A3"), -3),
                      (r.drums([(0, "k", 122), (0, "c", 100), (4 * s, "k", 124), (4 * s, "c", 108)], T), -8),
                      (r.bass([(0, n("D1"), 3.8 * s), (4 * s, n("D1"), 1.5)], T), -3)])
    # Critical 1: D, Bb, C, D. The lead: A D E F, G F, E C, then D (A under it).
    # Critical 2: D, F, C, D. The lead comes down first (F E D A), C F, E G, and ends on A (D under it).
    T = 8 * s + 1.5
    ring = ev(8 * s, 1.48, big, vel=124, strum=4, bend=vib(0.1, 5.0, 0.4, 0.5), tau=1.2)
    kit = [(0, "k", 120), (0, "c", 96), (2 * s, "k", 104), (3 * s, "k", 104), (4 * s, "s", 116), (6 * s, "s", 110), (7 * s, "k", 108), (8 * s, "k", 124), (8 * s, "c", 112)]
    riff = [ev(0, 2 * s, D5, vel=122), chug(2), chug(3), ev(4 * s, 2 * s, Bb5, vel=122), ev(6 * s, 2 * s, C5, vel=122), ring]
    low = [(0, n("D1"), 3.8 * s), (4 * s, n("Bb1"), 1.9 * s), (6 * s, n("C2"), 1.9 * s), (8 * s, n("D1"), 1.4)]
    c["crit"] = mix(r, T, r.wide(riff, T), [(line(T, "A3 D4 E4 F4 G4 F4 E4 C4", "D4", 1.48, "A3"), -3), (r.drums(kit, T), -8), (r.bass(low, T), -3)])
    riff = [ev(0, 2 * s, D5, vel=122), chug(2), chug(3), ev(4 * s, 2 * s, F5, vel=122), ev(6 * s, 2 * s, C5, vel=122), ring]
    low = [(0, n("D1"), 3.8 * s), (4 * s, n("F1"), 1.9 * s), (6 * s, n("C2"), 1.9 * s), (8 * s, n("D1"), 1.4)]
    c["crit2"] = mix(r, T, r.wide(riff, T), [(line(T, "F4 E4 D4 A3 C4 F4 E4 G4", "A4", 1.48, "D4"), -3), (r.drums(kit, T), -8), (r.bass(low, T), -3)])
    c["damage"] = mix(r, 0.6, r.wide([ev(0, 0.15, D5, vel=122, tau=0.3), ev(0.17, 0.4, N("D2 A2"), mute=True, tau=0.09)], 0.6),
                      [(r.drums([(0, "k", 116)], 0.6), -8), (r.bass([(0, n("D1"), 0.4)], 0.6), -6)])
    c["_ring"] = dict(explode=0.2, tier2=0.3, tier3=4 * s + 0.3, crit=8 * s + 0.3, crit2=8 * s + 0.3, damage=0.2)
    return c


def set_h2(bank):
    """Heroes: Heavy. D natural minor, 165 BPM. The tune is in the riff, on the low strings (D2 to D3): power chords
    and single low notes. A lead only answers on the last chord of Tier 3 and the Criticals (A3 up to D4, or F4 down to D4)."""
    tone = dict(drive=31.0, tight=95.0, bite=1.5, cab=4800.0, presence=3.0, thump=8.0, dip=-5.0)
    lead = dict(drive=30.0, tight=130.0, bite=1.0, cab=4200.0, dip=-1.5, presence=2.5, thump=1.5)
    dull = dict(tone, drive=26.0, tight=170.0, bite=2.2, cab=4200.0, presence=2.5, thump=0.0)
    r = Rig(bank, 113, tone, lead, room_db=-23.0)
    s = 60.0 / 165 / 4
    D5, F5, G5, C5 = N("D2 A2 D3"), N("F2 C3 F3"), N("G2 D3 G3"), N("C3 G3")
    big = N("D2 A2 D3 A3")
    sing = vib(0.2, 5.2, 0.2, 0.4)
    chug = lambda k: ev(k * s, s, n("D2"), mute=True)
    low1 = lambda k, w, d=1: ev(k * s, d * s, n(w), vel=122, tau=0.4)

    def answer(total, at, first, last, hold):
        """The lead, on the last chord only: one short note, then the held one, two guitars in unison."""
        out = 0
        for take, pan in ((0, 0.3), (1, -0.3)):
            evs = [ev(at, 2 * s, n(first), tau=0.4), ev(at + 2 * s, hold - 2 * s, n(last), bend=glide(-2, 0.08, sing), tau=1.6)]
            out = out + (1.0 if take == 0 else 0.85) * r.one(evs, total, lead, take, pan)
        return out

    c = steps(r, N("D2 F2 G2 A2 C3 D3"), True, 0.13, 0.06, dict(tone, tight=300.0, bite=4.0, thump=0.0, presence=4.5), (0, -4, -10, 0, 0, -8))
    c["bane"] = r.one([ev(0, 0.26, n("A2"), vel=100, bend=fall(5, 0.22), tau=0.09)], 0.3, dull)
    c["explode"] = mix(r, 0.7, r.wide([ev(0, 0.68, N("D2 A2 D3"), vel=122, bend=glide(-3, 0.09), tau=0.4)], 0.7), [(r.drums([(0, "k", 110)], 0.7), -9)])
    c["tier1"] = mix(r, 0.5, r.wide([ev(0, 0.46, N("D3 A3"), vel=104, bend=fall(3, 0.42), tau=0.17)], 0.5, dull))
    # Tier 2: the chord, a chug, the chord again.
    T = 3 * s + 0.8
    c["tier2"] = mix(r, T, r.wide([ev(0, 2 * s, D5, vel=120), chug(2), ev(3 * s, 0.78, D5, tau=0.6)], T),
                     [(r.drums([(0, "k", 114), (3 * s, "k", 108)], T), -8), (r.bass([(0, n("D1"), 2.8 * s), (3 * s, n("D1"), 0.7)], T), -5)])
    # Tier 3: D, F, G, then the low D chord; the lead answers A, D.
    T = 4 * s + 1.6
    c["tier3"] = mix(r, T, r.wide([ev(0, 2 * s, D5, vel=124), ev(2 * s, s, F5, vel=120), ev(3 * s, s, G5, vel=120), ev(4 * s, 1.58, big, vel=126, strum=4, tau=1.3)], T),
                     [(answer(T, 5 * s, "A3", "D4", 1.58 - s), -6),
                      (r.drums([(0, "k", 122), (0, "c", 96), (2 * s, "s", 108), (3 * s, "s", 112), (4 * s, "k", 126), (4 * s, "c", 108)], T), -8),
                      (r.bass([(0, n("D1"), 1.9 * s), (2 * s, n("F1"), 0.9 * s), (3 * s, n("G1"), 0.9 * s), (4 * s, n("D1"), 1.5)], T), -2)])
    # Critical 1: D, chug, F, G, F, C, D in power chords; the lead answers A, D.
    # Critical 2: D, then single notes A C, the D chord an octave up, C A, and the low D chord; the lead answers F, D.
    T = 8 * s + 1.5
    ring = ev(8 * s, 1.48, big, vel=126, strum=4, bend=vib(0.1, 5.0, 0.4, 0.5), tau=1.2)
    kit = [(0, "k", 122), (0, "c", 96), (2 * s, "k", 106), (4 * s, "s", 118), (6 * s, "k", 110), (7 * s, "s", 114), (8 * s, "k", 126), (8 * s, "c", 112)]
    riff = [ev(0, 2 * s, D5, vel=124), chug(2), ev(3 * s, s, F5, vel=120), ev(4 * s, 2 * s, G5, vel=122), ev(6 * s, s, F5, vel=120), ev(7 * s, s, C5, vel=120), ring]
    low = [(0, n("D1"), 2.8 * s), (3 * s, n("F1"), 0.9 * s), (4 * s, n("G1"), 1.9 * s), (6 * s, n("F1"), 0.9 * s), (7 * s, n("C2"), 0.9 * s), (8 * s, n("D1"), 1.4)]
    c["crit"] = mix(r, T, r.wide(riff, T), [(answer(T, 9 * s, "A3", "D4", 1.48 - s), -6), (r.drums(kit, T), -8), (r.bass(low, T), -2)])
    riff = [ev(0, 2 * s, D5, vel=124), low1(2, "A2"), low1(3, "C3"), ev(4 * s, 2 * s, N("D3 A3 D4"), vel=122), low1(6, "C3"), low1(7, "A2"), ring]
    low = [(0, n("D1"), 1.9 * s), (2 * s, n("A1"), 0.9 * s), (3 * s, n("C2"), 0.9 * s), (4 * s, n("D2"), 1.9 * s), (6 * s, n("C2"), 0.9 * s), (7 * s, n("A1"), 0.9 * s), (8 * s, n("D1"), 1.4)]
    c["crit2"] = mix(r, T, r.wide(riff, T), [(answer(T, 9 * s, "F4", "D4", 1.48 - s), -6), (r.drums(kit, T), -8), (r.bass(low, T), -2)])
    c["damage"] = mix(r, 0.6, r.wide([ev(0, 0.15, D5, vel=124, tau=0.3), ev(0.17, 0.4, N("D2 A2"), mute=True, tau=0.09)], 0.6),
                      [(r.drums([(0, "k", 118)], 0.6), -8), (r.bass([(0, n("D1"), 0.4)], 0.6), -4)])
    c["_ring"] = dict(explode=0.2, tier2=3 * s + 0.25, tier3=4 * s + 0.3, crit=8 * s + 0.3, crit2=8 * s + 0.3, damage=0.2)
    return c


SETS = {"h1": set_h1, "h2": set_h2, "h": set_h, "e": set_e, "a": set_a, "b": set_b, "c": set_c, "d": set_d}


# ---------------------------------------------------------------- level, fade, file

def soft_ceiling(x, ceil):
    """Only the peaks above 70% of the ceiling are bent."""
    knee = 0.7 * ceil
    a = np.abs(x)
    over = a > knee
    y = x.copy()
    y[over] = np.sign(x[over]) * (knee + (ceil - knee) * np.tanh((a[over] - knee) / (ceil - knee)))
    return y


RING_DOWN = 22.0     # dB the last chord has fallen, by itself, when the closing fade starts
RING_FADE = 0.16


def finish(x, kind, ring=None):
    """ring: the second from which the last chord is left to die (a set gives it per cue in "_ring")."""
    x = hp(x, 45)
    x[:12] *= np.linspace(0, 1, 12) if x.ndim == 1 else np.linspace(0, 1, 12)[:, None]
    if ring is None:
        x = fade_tail(x.copy(), 0.05 if kind in ("step", "bane") else 0.12)
    else:
        # An exponential decay (a straight line in dB) from `ring` to the fade; the lead and its vibrato die with the chord.
        a, b = int(ring * SR), len(x) - int(RING_FADE * SR)
        down = np.ones(len(x))
        down[a:] = 10.0 ** (-RING_DOWN / 20.0 * (np.arange(len(x) - a) / (b - a)))
        x = fade_tail(x * (down if x.ndim == 1 else down[:, None]), RING_FADE)
    for _ in range(3):
        x = x * gain(TARGET[kind] - loudness(x))
        x = soft_ceiling(x, CEIL[kind])
    return x


def render_set(args):
    key, work, dry = args
    global GUITAR_ONLY
    GUITAR_ONLY = bool(dry)
    cues = SETS[key](banks(work))
    ring = cues.pop("_ring", {})
    out = os.path.join(dry or OUT, key)
    os.makedirs(out, exist_ok=True)
    for name in [k for k in CUES + ["crit2"] if k in cues]:
        kind = "step" if name.startswith("step") else name.replace("crit2", "crit")
        x = finish(cues[name], kind, ring.get(name))
        wav = os.path.join(work, f"{key}-{name}.wav")
        sf.write(wav, x, SR, subtype="PCM_24")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "libvorbis", "-q:a", "4" if x.ndim == 2 else "3",
                        "-map_metadata", "-1", "-bitexact", os.path.join(out, name + ".ogg")], check=True)
    return key


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default=os.path.join(tempfile.gettempdir(), "tally-riffs-work"))
    ap.add_argument("--sets", default="h1,h2,e,h,a,b,c,d", help="set names, with commas")
    ap.add_argument("--dry", help="write the guitar alone (no drums, bass, room) to this folder, for measure.py --dir")
    a = ap.parse_args()
    os.makedirs(a.work, exist_ok=True)
    banks(a.work)
    with Pool(4) as pool:
        for done in pool.imap_unordered(render_set, [(k, a.work, a.dry) for k in a.sets.split(",")]):
            print("set", done, "done")
