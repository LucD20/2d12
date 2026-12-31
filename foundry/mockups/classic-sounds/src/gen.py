#!/usr/bin/env python3
"""Classic sounds: six sets for the roll tally, heroes and enemies, 14 cues each.
Round 2 (loot, melee, forge) is built from the recordings in src/samples/; round 1 (armory, town, arcade) from synthesis and a soundfont.

Run:  python3 src/gen.py [--work DIR] [--only loot,melee,forge,armory,town,arcade]
Out:  sounds/<direction>/<heroes|enemies>/<cue>.ogg   (the names of module/riffs.mjs)
The work folder holds WAVs and the soundfont notes; it can be deleted.
"""
import argparse
import os
import tempfile
from multiprocessing import Pool

import arcade
import armory
import forge
import loot
import melee
import town
from tools import OUT, PERIOD, STEEL, Notes, write

ROUND2 = {"loot": loot, "melee": melee, "forge": forge}
DIRECTIONS = ROUND2 | {"armory": armory, "town": town, "arcade": arcade}
CODED = {"loot": True, "melee": True, "forge": True, "armory": True, "town": True, "arcade": False}      # 8-bit A-law on the whole cue; the arcade's samples have their own 4 bits
FALL = {"loot": 8.0, "melee": 9.0, "forge": 8.0, "armory": 12.0, "town": 26.0, "arcade": 22.0}         # dB a result falls on top of its own decay while it rings down


def bank(args):
    Notes(args[0], dict([args[1]]))


def render(args):
    direction, side, work = args
    cues, ring = getattr(DIRECTIONS[direction], side)(work)
    write(cues, ring, os.path.join(OUT, direction, side), work, CODED[direction], FALL[direction], STEEL if direction in ROUND2 else PERIOD)
    return f"{direction}/{side}"


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default=os.path.join(tempfile.gettempdir(), "classic-sounds-work"))
    ap.add_argument("--only", default=",".join(DIRECTIONS))
    a = ap.parse_args()
    os.makedirs(a.work, exist_ok=True)
    only = a.only.split(",")
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        list(pool.imap_unordered(bank, [(a.work, item) for d in only for item in DIRECTIONS[d].BANKS.items()]))
        for done in pool.imap_unordered(render, [(d, side, a.work) for d in only for side in ("heroes", "enemies")]):
            print(done, "done")
