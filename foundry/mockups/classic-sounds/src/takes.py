"""Round 2: the recorded slices of src/samples/ as building blocks. Where each comes from: samples/SOURCES.md."""
import os
from functools import lru_cache

import numpy as np
import soundfile as sf

from tools import HERE, SR, fade_tail, gain, hp, lp, mix, norm, plate, repitch, struck, thump


@lru_cache(maxsize=None)
def raw(name):
    x, sr = sf.read(os.path.join(HERE, "samples", name + ".flac"))
    assert sr == SR
    return x


def take(name, semis=0.0, dur=None, lo=70.0, hi=None, start=0.0, fall=None, rise=None):
    """A slice. semis: tape pitch (down = bigger, longer). lo, hi: what is kept, Hz. start, dur: seconds, after the pitch.
    fall: seconds for an extra decay of 8.7 dB (negative: the ring dies that much slower). rise: seconds of fade in."""
    x = raw(name)
    x = repitch(x, semis) if semis else x.copy()
    x = hp(x, lo, 2)
    if hi:
        x = lp(x, hi, 2)
    x = x[int(start * SR):]
    if dur:
        x = x[: int(dur * SR)]
    if fall:
        x = x * np.exp(-np.arange(len(x)) / SR / fall)
    if rise:
        k = min(len(x), int(rise * SR))
        x[:k] *= np.linspace(0, 1, k) ** 2
    return fade_tail(x, min(0.03, len(x) / SR / 4))


def push(x, db):
    """Drives a sound into its ceiling, so the blow has an edge: the peaks flatten, the body comes up."""
    x = norm(x) * gain(db)
    return np.tanh(x)


def fwip(slice_, semis=0.0, hi=6000.0, dur=0.1, flick="coin-c", at=-6.0):
    """The short turn in the air before a thing lands. flick: what leaves the hand, so the cue starts at once."""
    return mix(dur, (0, take(slice_, semis, dur, lo=300, hi=hi), 0), (0, take(flick, at, 0.05, lo=500, hi=hi, fall=0.012), 1))


def blow(size=1.0):
    """The body under a blow: a low synthetic thump, felt more than heard."""
    return thump(200 * size, 78 * size, 0.062 / size, 0.5, contact=1.5)


def hum(f, tau, dur, seed=1):
    """A large iron plate left shaking: synthetic, low, under the recorded ring."""
    return struck(f, plate(1.0, 0.77, 20), tau, dur, slope=0.55, tilt=0.45, contact=1.2, split=0.007, seed=seed)
