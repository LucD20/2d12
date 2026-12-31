"""What the three directions share: struck things (modal synthesis), noise, placing, the period's codecs, the finish.
Loudness, true peak, filters and the soundfont reader come from the guitar's script (../../tally-riffs/src/gen.py), so both use one ruler."""
import importlib.util
import os
import subprocess

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("tally_riffs_gen", os.path.join(HERE, "..", "..", "tally-riffs", "src", "gen.py"))
riffs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(riffs)
SR, Bank, n, N, gain = riffs.SR, riffs.Bank, riffs.n, riffs.N, riffs.gain
hp, lp, bell_eq, fade_tail, repitch = riffs.hp, riffs.lp, riffs.bell, riffs.fade_tail, riffs.repitch
loudness, true_peak, TARGET, CEIL, soft_ceiling = riffs.loudness, riffs.true_peak, riffs.TARGET, riffs.CEIL, riffs.soft_ceiling
CUES = ["step1", "step2", "step3", "step4", "step5", "step6", "bane", "explode", "tier1", "tier2", "tier3", "crit", "crit2", "damage"]
OUT = os.path.join(HERE, "..", "sounds")
PERIOD = (22050, 9800)     # the period's samples a second, and the highest tone kept, Hz
STEEL = (32000, 12000)     # round 2: the same 8 bits, with more of the top left, because real steel lives there


def secs(s):
    return np.arange(int(s * SR)) / SR


def norm(x):
    return x / (np.abs(x).max() + 1e-12)


def mix(total, *layers):
    """layers: (seconds, sound, level in dB). Every sound is brought to peak 1 first."""
    out = np.zeros(int(total * SR))
    for at, x, db in layers:
        a = int(at * SR)
        x = norm(x)[: len(out) - a]
        out[a: a + len(x)] += x * gain(db)
    return out


# ---------------------------------------------------------------- struck things

BAR = (1.0, 2.756, 5.404, 8.933, 13.34)                       # a free bar: a blade
WOOD = (1.0, 2.572, 4.644, 6.984)                             # a thick, short bar: wood, bone
DISC = (1.0, 1.73, 2.33, 3.91, 4.11, 6.30)                    # a free disc: a coin
BELL = (0.5, 1.0, 1.2, 1.5, 2.0, 2.52, 2.67, 3.01, 4.17, 5.43)   # hum, prime, minor third, fifth, nominal and up


def plate(a=1.0, b=0.71, count=26):
    """The modes of a rectangular plate, lowest = 1: a shield, a helmet."""
    f = sorted((i * i / a ** 2 + j * j / b ** 2) for i in range(1, 9) for j in range(1, 9))
    return tuple(v / f[0] for v in f[:count])


def struck(f0, ratios, tau, dur, slope=0.6, tilt=0.5, contact=0.3, split=0.0, seed=1, amps=None):
    """A body struck once. tau: seconds for the lowest mode to fall 8.7 dB; higher modes die faster (slope).
    tilt: how much weaker each higher mode is. contact: how long the striker touches, in ms (longer = duller).
    split: each mode is two, this far apart (a real thing is never perfectly even): a slow beat."""
    rng = np.random.default_rng(seed)
    t = secs(dur)
    out = np.zeros(len(t))
    for i, r in enumerate(ratios):
        f = f0 * r * (1 + rng.normal(0, 0.004) * (i > 0))
        if f > 10500:
            break
        level = (amps[i] if amps else r ** -tilt) * rng.uniform(0.75, 1.25)
        env = np.exp(-t / (tau * r ** -slope if r > 1 else tau))
        for k, d in enumerate((-split / 2, split / 2) if split else (0.0,)):
            out += level * env * np.sin(2 * np.pi * f * (1 + d) * t) * (0.6 if k else 1.0)
    k = max(3, int(contact / 1000 * SR))
    return fade_tail(signal.fftconvolve(out, np.hanning(k + 2)[1:-1])[: len(t)], dur * 0.25)


def burst(dur, tau, lo, hi, seed=1, order=2):
    """A short band of noise: the slap, crunch or crack of a contact."""
    x = np.random.default_rng(seed).normal(0, 1, int(dur * SR))
    x = lp(hp(x, lo, order), hi, order) * np.exp(-secs(dur) / tau)[: len(x)]
    x[:20] *= np.linspace(0, 1, 20)
    return fade_tail(x, dur * 0.25)


def thump(f0, f1, tau, dur, bend=0.03, contact=2.0):
    """A heavy, soft body: one low tone that falls from f0 to f1."""
    t = secs(dur)
    f = f1 + (f0 - f1) * np.exp(-t / bend)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau)
    return fade_tail(signal.fftconvolve(x, np.hanning(int(contact / 1000 * SR)))[: len(t)], dur * 0.25)


def rings(count, span, lo, hi, dur, tau=0.012, seed=1, contact=0.25):
    """Many small links touching, dense at first: mail, a chain."""
    rng = np.random.default_rng(seed)
    out = np.zeros(int(dur * SR))
    for k in range(count):
        at = 0.0 if k == 0 else min(rng.exponential(span), dur - 0.03)
        f = np.exp(rng.uniform(np.log(lo), np.log(hi)))
        x = struck(f, (1.0, 1.51, 2.37), tau * rng.uniform(0.6, 1.6), 0.12, contact=contact, seed=seed * 100 + k, tilt=0.8)
        a = int(at * SR)
        x = x[: len(out) - a] * rng.uniform(0.3, 1.0) * np.exp(-at / (span * 1.6))
        out[a: a + len(x)] += x
    return out


def scrape(dur, f0, f1, width=0.35, rough=85.0, seed=1, body=None, rise=0.004):
    """Metal sliding on metal: noise in a band that moves from f0 to f1 Hz, shaken by the stick and slip; body: what it makes ring."""
    rng = np.random.default_rng(seed)
    size = int(dur * SR)
    x = rng.normal(0, 1, size + 2048)
    f, t, z = signal.stft(x, SR, nperseg=1024, noverlap=768)
    pos = np.clip(t / dur, 0, 1)
    mid = np.log2(f0) + (np.log2(f1) - np.log2(f0)) * pos
    z = z * np.exp(-0.5 * ((np.log2(np.maximum(f, 20))[:, None] - mid[None, :]) / width) ** 2)
    y = signal.istft(z, SR, nperseg=1024, noverlap=768)[1][:size]
    s = np.arange(size) / SR
    y = y * (0.65 + 0.35 * np.sin(2 * np.pi * rough * s + 2.0 * np.sin(2 * np.pi * 7 * s))) * np.clip(s / rise, 0, 1) * np.exp(-s / (dur * 0.45))
    if body is not None:
        y = norm(y) + 0.8 * norm(signal.fftconvolve(y, body)[:size])
    return fade_tail(y, dur * 0.2)


def room(x, db, decay=0.05, seed=3):
    """The walls of a small stone room: early, dull, gone in a tenth of a second."""
    ir = np.random.default_rng(seed).normal(0, 1, int(0.3 * SR)) * np.exp(-secs(0.3) / decay)
    ir[: int(0.006 * SR)] = 0
    ir = lp(hp(ir, 250), 3500)
    ir /= np.sqrt((ir ** 2).sum())
    return x + signal.fftconvolve(x, ir)[: len(x)] * gain(db)


# ---------------------------------------------------------------- recorded notes (FluidR3_GM, through fluidsynth)

class Notes:
    """Soundfont notes by name; `banks` = {name: (channel, program, notes, seconds held)}."""

    def __init__(self, work, banks):
        self.b = {k: Bank(work, f"cs-{k}-{ch}-{prog}-{notes[0]}-{notes[-1]}-{hold}", ch, prog, notes, 112, hold + 0.8, hold) for k, (ch, prog, notes, hold) in banks.items()}

    def __call__(self, bank, note, dur=None, vel=112, rel=0.05, bend=None, tune=0.0):
        """dur: seconds until the note is let go (rel: how long that takes); bend: f(seconds) -> semitones."""
        x = self.b[bank].get(n(note) if isinstance(note, str) else note, vel)
        if bend is not None:
            x = repitch(x, bend(secs(len(x) / SR)) + tune)
        elif tune:
            x = repitch(x, tune)
        return x.copy() if dur is None else fade_tail(x[: int((dur + rel) * SR)].copy(), rel)


# ---------------------------------------------------------------- the period's formats

def alaw(x):
    """8-bit A-law and back (the format Dominions' manual allows). Its noise follows the sound, so a tail doesn't hiss."""
    A, c = 87.6, 1 + np.log(87.6)
    a = np.abs(x)
    y = np.where(a < 1 / A, A * a / c, (1 + np.log(np.maximum(a, 1 / A) * A)) / c)
    y = (np.floor(y * 128) + 0.5) / 128
    back = np.where(y < 1 / c, y * c / A, np.exp(np.minimum(y, 1.0) * c - 1) / A)
    return np.where(a < 2 ** -13, 0.0, np.sign(x) * back)


_STEP = [int(v) for v in np.round(7 * 1.1 ** np.arange(89))]
_INDEX = (-1, -1, -1, -1, 2, 4, 6, 8)


def adpcm(x, rate=8000):
    """A sample as an arcade board of the time keeps it: `rate` a second, 4 bits each (IMA's table), and back to 44.1 kHz."""
    peak = np.abs(x).max()
    y = signal.resample_poly(x / peak * 0.9, rate, SR)
    out, guess, i = np.zeros(len(y)), 0.0, 30
    for k, v in enumerate(y * 32767):
        st = _STEP[i]
        d = v - guess
        code = min(7, int(abs(d) * 4 / st))
        diff = st * (code + 0.5) / 4
        guess = min(32767.0, max(-32768.0, guess + (diff if d >= 0 else -diff)))
        i = min(88, max(0, i + _INDEX[code]))
        out[k] = guess / 32767
    return signal.resample_poly(out, SR, rate)[: len(x)] / 0.9 * peak


def period(x, coded, form=PERIOD):
    """Through the period's sample rate, and 8-bit A-law when coded; back at 44.1 kHz."""
    rate, top = form
    down = np.gcd(rate, SR)
    y = signal.resample_poly(lp(x, top, 4), rate // down, SR // down)
    if coded:
        top = np.abs(y).max()
        y = alaw(y / top * 0.98) / 0.98 * top
    y = signal.resample_poly(y, SR // down, rate // down)
    return np.pad(y, (0, max(0, len(x) - len(y))))[: len(x)]


# ---------------------------------------------------------------- the finish

RING_FADE = 0.12


def limit(x, ceil):
    """Turns the loudest moments down smoothly (3 ms ahead) before soft_ceiling bends what is left."""
    w = int(0.003 * SR)
    a = np.abs(x)
    top = np.lib.stride_tricks.sliding_window_view(np.pad(a, (w, w)), 2 * w + 1).max(axis=1)
    g = np.minimum(1.0, ceil / np.maximum(top, 1e-9))
    h = np.hanning(2 * w + 1)
    return x * np.convolve(np.pad(g, (w, w), mode="edge"), h / h.sum(), "valid")


def finish(x, kind, ring=None, coded=True, fall=14.0, form=PERIOD):
    """ring: the second from which the last sound is left to die. On top of its own decay it falls `fall` dB more, evenly, then a short fade."""
    x = hp(x, 40)
    x[:10] *= np.linspace(0, 1, 10)
    if ring is None:
        x = fade_tail(x.copy(), 0.04)
    else:
        a, b = int(ring * SR), len(x) - int(RING_FADE * SR)
        down = np.ones(len(x))
        down[a:] = 10.0 ** (-fall / 20.0 * (np.arange(len(x) - a) / (b - a)))
        x = fade_tail(x * down, RING_FADE)
    for _ in range(6):
        x = x * gain(TARGET[kind] - loudness(x))
        x = soft_ceiling(limit(x, 0.92 * CEIL[kind]), CEIL[kind])
    x = period(x, coded, form)
    x *= min(gain(TARGET[kind] - loudness(x)), CEIL[kind] / true_peak(x))
    x[-64:] *= np.linspace(1, 0, 64)
    return x


def write(cues, rings_at, folder, work, coded, fall, form=PERIOD):
    os.makedirs(folder, exist_ok=True)
    tag = folder.replace(os.sep, "-").strip("-.")[-40:]
    for name in CUES:
        kind = "step" if name.startswith("step") else name.replace("crit2", "crit")
        x = finish(cues[name], kind, rings_at.get(name), coded, fall, form)
        wav = os.path.join(work, f"{tag}-{name}.wav")
        sf.write(wav, x, SR, subtype="PCM_24")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "libvorbis", "-q:a", "4", "-map_metadata", "-1", "-bitexact",
                        os.path.join(folder, name + ".ogg")], check=True)
