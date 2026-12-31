"""Town drums: hand drums and kalimba for the numbers, pan flute, horn and timpani for the results. All soundfont recordings.
Heroes: G minor with a natural sixth (Dorian). Enemies: C with the flat second and the flat fifth, an octave lower and slower."""
import numpy as np

from tools import SR, Notes, bell_eq, gain, hp, lp, mix, n, norm, repitch, room

BANKS = {
    "kit": (9, 0, [41, 45, 60, 62, 63, 64], 1.6),
    "kalimba": (0, 108, range(43, 80), 1.4),
    "flute": (0, 75, range(55, 86), 1.8),
    "horn": (0, 60, range(36, 78), 2.2),
    "trombone": (0, 57, range(34, 72), 2.2),
    "timpani": (0, 47, range(34, 56), 2.2),
    "taiko": (0, 116, range(34, 56), 1.8),
    "bassoon": (0, 70, range(34, 66), 2.2),
    "marimba": (0, 12, range(36, 72), 1.2),
    "tuba": (0, 58, range(28, 56), 2.2),
}
HAND = {"open": 63, "slap": 62, "low": 64, "high": 60}


def line(r, bank, text, s, at=0.0, last=1.0, legato=0.92, vel=112, bend=None):
    """A phrase: 'G4:2 A4:1 D5' is note:length in sixteenths of s seconds; the note with no length is held for `last` seconds."""
    out, t = [], at
    for word in text.split():
        note, _, k = word.partition(":")
        if note == "-":
            t += float(k) * s
            continue
        dur = float(k) * s * legato if k else last
        out.append((t, r(bank, note, dur, vel, rel=0.05 if k else 0.12, bend=None if k else bend)))
        t += float(k or 0) * s
    return out


def lay(total, *parts):
    """parts: (list of (seconds, sound), level in dB). A part keeps its notes' own balance."""
    out = np.zeros(int(total * SR))
    for notes, db in parts:
        layer = np.zeros(len(out))
        for at, x in notes:
            a = int(at * SR)
            x = x[: len(out) - a]
            layer[a: a + len(x)] += x
        out += norm(layer) * gain(db)
    return out


def drum(r, bank, hits, s=1.0):
    """hits: (sixteenth, note or name, velocity)."""
    out = [(k * s, r(bank, HAND.get(w, w), vel=v)) for k, w, v in hits]
    return [(t, stick(x)) for t, x in out] if bank == "taiko" else out


def vibrato(depth, rate, after):
    return lambda t: depth * np.clip((t - after) / 0.4, 0, 1) * np.sin(2 * np.pi * rate * t)


def stick(taiko):
    """A big drum struck with a hard stick: the recording with its skin noise lifted, so a small speaker plays it too."""
    return bell_eq(taiko, 900, 7.0, 0.5)


def step(r, bank, note, hand, hand_db, pitch_db=0.0, tau=0.075, tune=0.0, up=0.0, dull=2000):
    """One number: a hand drum with one plucked note inside it, both short."""
    t = np.arange(int(0.2 * SR)) / SR
    a, b = r(bank, note, tune=tune), hand
    y = mix(0.2, (0, a[: len(t)] * np.exp(-t[: len(a)] / tau), pitch_db), (0, b[: len(t)] * np.exp(-t[: len(b[: len(t)])] / 0.06), hand_db))
    # up (0 to 5): the hand moves from the middle of the skin to its rim, so each number is brighter
    return bell_eq(lp(y, dull * 2 ** (up * 0.5), 1), 2200, -6 + 3.0 * up, 0.6)


def heroes(work):
    r = Notes(work, BANKS)
    c, ring = {}, {}
    hands = [("low", -3), ("low", 0), ("open", 0), ("open", 2), ("slap", 0), ("high", 0)]
    for i, (note, (h, up)) in enumerate(zip("G3 Bb3 C4 D4 F4 G4".split(), hands)):
        c[f"step{i + 1}"] = step(r, "kalimba", note, repitch(r("kit", HAND[h]), up), -3.0, tune=(0.13, 0, 0, 0, 0, 0.08)[i], up=i)
    # Bane: the drum's skin pressed while it sounds, the pitch falling.
    c["bane"] = mix(0.32, (0, r("kit", 64, 0.26, bend=lambda t: -7 * np.clip(t / 0.2, 0, 1)), 0), (0, r("kalimba", "Bb3", 0.2, rel=0.08, bend=lambda t: -3 * np.clip(t / 0.2, 0, 1)), -7))
    # Exploding 12: a roll of the fingers into a high open note.
    s = 0.055
    c["explode"] = lay(0.75, (drum(r, "kit", [(0, "low", 100), (1, "open", 104), (2, "slap", 112), (3, "high", 120)], s), 0),
                       (line(r, "kalimba", "G3:1 D4:1 G4:1 D5", s, last=0.5), -4), ([(3 * s, r("timpani", "G2", 0.5))], -5), ([(3 * s, r("flute", "D5", 0.3, rel=0.2))], -9))
    ring["explode"] = 0.3
    # Tier 1: the flute falls away and doesn't finish; one damped drum.
    c["tier1"] = lay(0.55, ([(0, r("kit", 64, 0.3, 104)), (0.13, r("kit", 62, 0.2, 80))], 0), ([(0, r("flute", "C5", 0.13, rel=0.04)), (0.15, r("flute", "A4", 0.3, rel=0.1, bend=lambda t: -1.5 * np.clip((t - 0.08) / 0.2, 0, 1)))], -4))
    ring["tier1"] = 0.16
    # Tier 2: three rising notes on the flute over hand drums, home on G.
    s = 0.11
    c["tier2"] = room(lay(1.15, (line(r, "flute", "D4:1 F4:1 G4", s, last=0.75, bend=vibrato(0.15, 5.2, 0.15)), -2),
                          (drum(r, "kit", [(0, "low", 122), (0, 41, 96), (1, "open", 96), (2, "low", 112), (2, 41, 100)], s), 0), (line(r, "kalimba", "G3:2 G3", s, last=0.8), -6),
                          ([(2 * s, r("timpani", "G2", 0.9))], -4)), -20)
    ring["tier2"] = 2 * s + 0.25
    # Tier 3: horns in fifths, three notes and home, with timpani under each change.
    s = 0.12
    T = 4 * s + 1.45
    c["tier3"] = room(lay(T, (line(r, "horn", "G3:2 Bb3:1 A3:1 G3", s, last=1.2) + line(r, "horn", "D4:2 F4:1 E4:1 D4", s, last=1.2), -1),
                          (line(r, "horn", "G4:2 Bb4:1 C5:1 D5", s, last=1.2, vel=118), 0),
                          (line(r, "flute", "G4:2 Bb4:1 C5:1 D5", s, last=1.1, bend=vibrato(0.15, 5.0, 0.3)), -3),
                          (drum(r, "timpani", [(0, "G2", 127), (2, "D2", 104), (3, "D2", 108), (4, "G2", 116)], s), -1),
                          (drum(r, "kit", [(0, 41, 112), (0, "low", 124), (1, "open", 92), (2, "slap", 104), (3, "open", 104), (4, 41, 108), (4, "low", 112)], s), 0)), -18)
    ring["tier3"] = 4 * s + 0.3
    # Critical 1: a fanfare. Horns: G, F G, C, Bb A, and up to D over G and D. Critical 2: from the top down, ending on G.
    T = 8 * s + 1.5
    beat = [(0, 41, 112), (0, "low", 124), (1, "open", 92), (2, "open", 100), (3, "slap", 108), (4, "low", 116), (5, "open", 92), (6, "slap", 108), (7, "slap", 112), (8, 41, 108), (8, "low", 112)]
    fast = [(0, "G2", 127), (4, "C2", 112), (6, "D2", 106), (7, "D2", 112), (7.5, "D2", 116), (8, "G2", 114)]
    for name, top, mid, low in (("crit", "G4:2 F4:1 G4:1 C5:2 Bb4:1 A4:1 D5", "D4:2 C4:1 D4:1 E4:2 F4:1 F4:1 G4", "G3:4 C3:2 D3:2 G3"),
                                ("crit2", "D5:1 C5:1 Bb4:2 C5:1 A4:1 F4:2 G4", "G4:2 G4:2 F4:2 D4:2 D4", "G3:4 F3:2 D3:2 G3")):
        c[name] = room(lay(T, (line(r, "horn", top, s, last=1.3, vel=120), 0), (line(r, "horn", mid, s, last=1.3), -4), (line(r, "trombone", low, s, last=1.3), -5),
                            (line(r, "flute", top, s, last=1.1, bend=vibrato(0.15, 5.0, 0.3)), -5), ([(8 * s, r("horn", "D4", 1.3)), (8 * s, r("horn", "G3", 1.3))], -6),
                            (drum(r, "timpani", fast, s), -1), (drum(r, "kit", beat, s), 0)), -18)
        ring[name] = 8 * s + 0.3
    # Damage: two drums and a low note.
    c["damage"] = lay(0.65, (drum(r, "kit", [(0, "low", 120), (0, 41, 116), (1, "slap", 104)], 0.09), 0), ([(0, r("timpani", "G2", 0.5))], -3), ([(0, r("kalimba", "G3", 0.4))], -8))
    ring["damage"] = 0.2
    return c, ring


def enemies(work):
    r = Notes(work, BANKS)
    c, ring = {}, {}
    # Low skins with a dull wooden note: C, Db, Eb, F, Gb, Bb.
    for i, (note, skin, up) in enumerate(zip("C3 Db3 Eb3 F3 Gb3 Bb3".split(), (38, 40, 42, 45, 48, 51), (0, 1.2, 2.1, 2.7, 4.2, 5))):
        c[f"step{i + 1}"] = step(r, "marimba", note, bell_eq(hp(r("taiko", skin), 110), 1000, 7.0 + 0.8 * up, 0.6), 0.0, pitch_db=0.0, tau=0.045, up=up, dull=1200)
    c["bane"] = mix(0.34, (0, r("taiko", 48, 0.08, rel=0.15), -9), (0, r("kit", 63, 0.2, rel=0.1, bend=lambda t: -1 - 7 * np.clip(t / 0.2, 0, 1)), 0), (0, r("marimba", "Gb3", 0.2, rel=0.08, bend=lambda t: -4 * np.clip(t / 0.2, 0, 1)), -1))
    s = 0.075
    c["explode"] = lay(0.8, (drum(r, "taiko", [(0, 48, 116), (1, 44, 114), (2, 38, 120)], s), 0), (line(r, "trombone", "Gb2:2 C3", s, last=0.4), -10), (line(r, "bassoon", "C3:2 Gb3", s, last=0.4), -2))
    ring["explode"] = 0.32
    c["tier1"] = lay(0.6, (drum(r, "taiko", [(0, 40, 104)]), 0), ([(0, r("bassoon", "Eb3", 0.15, rel=0.05)), (0.17, r("bassoon", "Db3", 0.32, rel=0.1, bend=lambda t: -1.5 * np.clip((t - 0.08) / 0.22, 0, 1)))], -3))
    ring["tier1"] = 0.18
    # Tier 2: a low reed, Db down to C, over one big drum.
    s = 0.14
    c["tier2"] = room(lay(1.2, (line(r, "bassoon", "Eb3:1 Db3:1 C3", s, last=0.75), -2), (line(r, "tuba", "C2:2 C2", s, last=0.75), -5), (drum(r, "taiko", [(0, 42, 116), (2, 36, 122)], s), 0)), -17)
    ring["tier2"] = 2 * s + 0.25
    # Tier 3: reeds and horns, C Eb Db C and the flat fifth; it ends with Gb left hanging over C.
    s = 0.15
    T = 4 * s + 1.45
    c["tier3"] = room(lay(T, (line(r, "trombone", "C3:2 Eb3:1 Db3:1 C3", s, last=1.25, vel=118), -7), (line(r, "tuba", "C2:2 C2:2 C2", s, last=1.25), -3), (line(r, "horn", "G3:2 Bb3:1 Ab3:1 Gb3", s, last=1.2), -3),
                          (line(r, "bassoon", "C3:2 Eb3:1 Db3:1 C3", s, last=1.2, vel=120), 0), (drum(r, "taiko", [(0, 38, 127), (0, 45, 110), (2, 42, 104), (3, 42, 108), (4, 36, 112), (4, 45, 90)], s), 0)), -16)
    ring["tier3"] = 4 * s + 0.3
    # Criticals: 1 climbs C Db Eb Gb F and stops on Gb; 2 comes down Ab Gb Eb Db to C, with Db rubbing on it in the horns.
    T = 7 * s + 1.45
    pound = [(0, 38, 127), (0, 45, 112), (2, 42, 100), (3, 42, 108), (4, 38, 116), (5.5, 42, 100), (6, 42, 108), (6.5, 42, 114), (7, 36, 112), (7, 45, 92)]
    for name, top, mid, low in (("crit", "C3:2 Db3:1 Eb3:1 Gb3:2 F3:1 Gb3", "G2:2 Ab2:2 Db3:2 Db3:1 C3", "C2:4 Db2:3 C2"),
                                ("crit2", "Ab3:1 Gb3:1 Eb3:2 Gb3:1 Eb3:1 Db3:1 C3", "Eb3:2 C3:2 Db3:2 Ab2:1 G2", "C2:4 Ab1:3 C2")):
        c[name] = room(lay(T, (line(r, "bassoon", top, s, last=1.3, vel=120), 0), (line(r, "horn", top, s, last=1.3, vel=118), -5), (line(r, "bassoon", mid, s, last=1.3), -5), (line(r, "tuba", low, s, last=1.3), -3),
                            (line(r, "trombone", top, s, last=1.2), -9), ([(7 * s, r("horn", "Db3" if name == "crit2" else "C3", 1.2))], -7), (drum(r, "taiko", pound, s), 0)), -16)
        ring[name] = 7 * s + 0.3
    c["damage"] = lay(0.7, (drum(r, "taiko", [(0, 38, 108), (0, 47, 118), (1, 45, 104)], 0.12), 0), (drum(r, "kit", [(0, 45, 110), (0, "low", 110)]), 0), ([(0, r("tuba", "C2", 0.35, rel=0.15))], -9), ([(0, r("bassoon", "C3", 0.12, rel=0.15))], -6))
    ring["damage"] = 0.25
    return c, ring
