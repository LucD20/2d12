#!/usr/bin/env python3
"""Cuts the short slices of round 2 out of the downloaded packs: python3 -I src/cut.py --from DIR
DIR holds one unpacked folder per pack. Out: src/samples/<name>.flac (mono, 44.1 kHz, peak -1 dB) and src/samples/SOURCES.md.
Only needed to add or change a slice: gen.py reads the slices."""
import argparse
import os
import subprocess
from multiprocessing import Pool

import numpy as np
import soundfile as sf

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "samples")
PAGE = "https://opengameart.org/content/"
# pack: (folder, page, author)
PACKS = {
    "strikes": ("medieval_sfx_weapon_on_weapon_", "medieval-sound-effects-weapon-impacts", "Ben Jaszczak and Brian Nelson (Still North Media)"),
    "metalwood": ("100-CC0-wood-metal-SFX", "100-cc0-metal-and-wood-sfx", "rubberduck"),
    "rpg80": ("80-CC0-RPG-SFX_0", "80-cc0-rpg-sfx", "rubberduck"),
    "breaking": ("sfx_breaking_and_falling", "75-cc0-breaking-falling-hit-sfx", "rubberduck"),
    "kenney": ("RPGsounds_Kenney", "50-rpg-sound-effects", "Kenney"),
    "rpgpack": ("rpg_sound_pack", "rpg-sound-pack", "artisticdude"),
    "accessory": ("accessory", "fantasy-accessory-sfx-library", "Vehicle (Jan Schupke)"),
    "weapons": ("weapons-apparel", "fantasy-weapons-and-apparel-sfx-library", "Vehicle (Jan Schupke)"),
    "splatter": ("independent_nu_ljudbank-extreme_splatter", "2-wooden-squish-splatter-sequences", "Independent.nu, sent in by qubodup"),
    "woodhits": ("independent_nu_ljudbank-wood_crack_hit_destruction", "35-wooden-crackshitsdestructions", "Independent.nu, sent in by qubodup"),
    "ogrebane": ("wood_and_metal_vol.2_0", "wood-and-metal-sound-effects-volume-2", "Ogrebane"),
    "coins": ("coins_-_starninjas", "12-coin-sound-effects", "StarNinjas"),
    "dings": ("ding_-_starninjas", "4-metal-dingsrings", "StarNinjas"),
    "blocks": ("impact_-_starninjas", "10-impactshield-blocks", "StarNinjas"),
    "clashes": ("sword_clash_-_starninjas_0", "20-sword-sound-effects-attacks-and-clashes", "StarNinjas"),
    "sack": ("gold_sack", "sack-of-gold", "Amarikah"),
    "metal": ("", "metal-impact-sounds", "BMacZero"),
}
# slice: (pack, file without its extension, from, length) in seconds; from None: from the first sound in the file.
S = {}


def cut(pack, *rows):
    for name, file, start, length in rows:
        assert name not in S, name
        S[name] = (pack, file, start, length)


cut("strikes",                                           # one strike each, out of long takes
    ("spear-haft-blade", "Spear Spear Blade on Haft", 7.35, 0.37), ("spear-haft-knock", "Spear Spear Blade on Haft", 4.99, 0.5), ("spear-haft-heavy", "Spear Spear Blade on Haft", 6.55, 0.6),
    ("haft-on-haft", "Axe Spear Haft on Haft", 1.40, 0.38), ("haft-crack", "Axe Spear Haft on Haft", 3.43, 0.4), ("haft-drop", "Spear Spear Haft on Haft", 3.01, 0.5),
    ("mace-haft-a", "Mace Spear Haft", 1.21, 0.5), ("mace-haft-b", "Mace Spear Haft", 5.67, 0.5), ("mace-haft-c", "Mace Spear Haft", 3.00, 0.5),
    ("seax-haft", "Seax Spear Blade on Haft", 3.08, 0.5), ("sabre-haft", "Axe Sabre Haft on Blade", 0.67, 0.42), ("sabre-haft-low", "Axe Sabre Haft on Blade", 2.85, 0.5),
    ("sword-haft", "Spear Norse Sword Haft on Blade", 6.79, 0.6), ("seax-axe", "Seax Axe Blade on Blade", 4.17, 0.5), ("sword-katana", "Norse Sword Katana Blade on Blade", 13.86, 0.9), ("sword-katana-high", "Norse Sword Katana Blade on Blade", 14.85, 0.8),
    ("dagger-axe", "Dagger Axe Blade on Blade", 4.33, 0.5), ("sabre-katana", "Sabre Katana Blade on Blade", 12.29, 0.86), ("sabre-katana-b", "Sabre Katana Blade on Blade", 0.46, 0.79),
    ("sabre-katana-c", "Sabre Katana Blade on Blade", 4.26, 0.7), ("seax-sword", "Seax Norse Sword Blade on Blade", 1.38, 0.5), ("seax-sword-b", "Seax Norse Sword Blade on Blade", 6.05, 1.0),
    ("sabre-sword", "Sabre Norse Sword Blade on Blade", 12.46, 0.9), ("sabre-sword-high", "Sabre Norse Sword Blade on Blade", 13.39, 0.8), ("hilt-skid", "Sabre Norse Sword Hilt on Blade", 0.48, 1.2),
    ("axe-sword-low", "Axe Norse Sword Haft on Blade", 1.86, 0.75), ("axe-sword-mid", "Axe Norse Sword Haft on Blade", 4.95, 0.75), ("axe-sword", "Axe Norse Sword Blade on Blade", 5.87, 0.38),
    ("axe-sword-b", "Axe Norse Sword Blade on Blade", 2.10, 0.7), ("axe-katana", "Axe Katana Blade on Blade", 6.98, 0.87), ("axe-katana-b", "Axe Katana Blade on Blade", 1.17, 0.76),
    ("axe-hilt", "Axe Sabre Blade on Hilt", 0.12, 0.44), ("axe-hilt-b", "Axe Sabre Blade on Hilt", 1.08, 0.55), ("spear-spear", "Spear Spear Blade on Blade", 3.61, 1.6), ("spear-spear-b", "Spear Spear Blade on Blade", 0.20, 1.0),
    ("mace-axe", "Mace Axe Blade and Haft", 4.43, 0.6), ("mace-axe-haft", "Mace Axe Blade and Haft", 1.58, 0.6), ("mace-sword", "Mace Norse Sword Blade", 5.33, 0.45), ("mace-sword-b", "Mace Norse Sword Blade", 3.66, 0.9),
    ("mace-spear", "Mace Spear Blade", 6.24, 0.8), ("mace-spear-b", "Mace Spear Blade", 3.19, 0.6), ("mace-sabre", "Mace Sabre Blade", 8.09, 0.5), ("mace-seax", "Mace Seax Blade", 0.94, 0.8), ("mace-katana", "Mace Katana Blade", 2.93, 0.6))
cut("clashes", ("clash-short", "sword_clash.5", None, 0.6), ("clash-ring", "sword_clash.4", None, 0.9), ("clash-ring-b", "sword_clash.8", None, 1.0))
cut("weapons", ("knives-long", "sword-knife-clash-05", None, 2.2), ("knives-long-b", "sword-knife-clash-04", None, 2.2), ("knives-ring", "sword-knife-clash-07", None, 2.0), ("scrape-long", "sword-thermos-scrape-03", 0.25, 0.7),
    ("scrape-long-b", "sword-thermos-scrape-05", None, 0.7), ("scrape-low", "sword-table-leg-scrape-02", None, 1.2), ("scrape-groan", "sword-table-leg-scrape-03", None, 1.4), ("steel-cup", "sword-thermos-hit-01", None, 2.2),
    ("boot-jump", "boots-leather-jump-01", None, 0.3))
cut("splatter", ("wet-a", "crack11", 1.10, 0.24), ("wet-b", "crack11", 4.69, 0.4), ("wet-c", "crack11", 1.82, 0.4), ("wet-d", "crack12", 0.15, 0.24), ("wet-e", "crack12", 1.55, 0.5), ("wet-f", "crack12", 4.42, 0.4))
cut("woodhits", ("splinter-a", "crack01", None, 0.35), ("splinter-b", "crack06", None, 0.5), ("splinter-c", "crack05", 0.0, 0.8), ("splinter-d", "crack10", None, 0.4), ("splinter-e", "crack04", None, 0.35),
    ("beam-a", "impactwood14", None, 0.7), ("beam-b", "impactwood11", None, 0.6), ("beam-c", "impactwood13", None, 0.5))
cut("breaking", ("break-wood-a", "bfh1_wood_breaking_02", None, 0.25), ("break-wood-b", "bfh1_wood_breaking_04", None, 0.3), ("club-a", "bfh1_wood_hit_01", None, 0.25), ("club-b", "bfh1_wood_hit_02", None, 0.28), ("club-c", "bfh1_wood_hit_03", None, 0.4),
    ("body-a", "bfh1_hit_08", None, 0.35), ("body-b", "bfh1_hit_12", None, 0.5), ("body-c", "bfh1_hit_01", None, 0.6), ("glass-tap", "bfh1_glass_hit_01", None, 0.25), ("pot-break", "bfh1_breaking_02", None, 0.5), ("pot-break-b", "bfh1_breaking_03", None, 0.45),
    ("shards", "bfh1_rock_falling_07", None, 0.3), ("crock", "bfh1_rock_breaking_03", None, 0.4), ("crock-b", "bfh1_rock_breaking_01", None, 0.6), ("clatter", "bfh1_metal_falling_01", 0.27, 0.8), ("clatter-b", "bfh1_metal_falling_02", None, 0.7),
    ("scrap", "bfh1_metal_hit_06", None, 0.35), ("scrap-low", "bfh1_metal_hit_04", None, 0.4), ("iron-thud", "bfh1_metal_hit_05", None, 0.33), ("iron-hit", "bfh1_metal_hit_02", None, 0.5), ("junk", "bfh1_misc_07", None, 0.6))
cut("metalwood", ("break-long", "wood_breaking_01", None, 0.5), ("crack-dry", "wood_cracking_02", None, 0.2), ("mallet", "wood_hammer_01", None, 0.3), ("mallet-low", "wood_hammer_02", None, 0.23), ("board", "wood_misc_08", None, 0.25), ("board-low", "wood_misc_03", None, 0.4),
    ("board-high", "wood_hit_05", None, 0.25), ("bone-knock", "wood_misc_01", None, 0.3), ("hammer-a", "hammer_01", None, 0.4), ("hammer-b", "hammer_02", None, 0.24), ("hammer-c", "hammer_03", None, 0.22), ("hammer-d", "hammer_04", None, 0.25),
    ("iron-a", "metal_hit_03", None, 0.35), ("iron-b", "metal_hit_04", None, 0.35), ("iron-c", "metal_hit_05", None, 0.3), ("sheet-a", "metal_sheet_01", None, 0.4), ("sheet-b", "metal_sheet_02", None, 0.4), ("sheet-c", "metal_sheet_05", None, 0.27),
    ("sheet-d", "metal_sheet_06", None, 0.6), ("sheet-e", "metal_sheet_03", None, 0.55), ("gate", "metal_slam_01", None, 0.5), ("gate-shut", "metal_close_01", None, 0.8), ("gate-rattle", "metal_open_01", None, 1.0), ("bolt", "lock_open_01", 0.4, 0.34),
    ("links-a", "keys_06", None, 0.6), ("links-b", "keys_07", None, 0.55), ("links-c", "keys_05", None, 0.5), ("ratchet", "tools_04", 0.25, 0.5), ("nail", "tools_12", None, 0.35), ("crate-fall", "metal_falling_02", None, 0.8), ("scatter", "metal_falling_01", 0.0, 1.5))
cut("blocks", ("block-a", "impact.1", None, 0.5), ("block-b", "impact.3", None, 0.6), ("block-c", "impact.4", None, 1.0), ("block-d", "impact.9", None, 0.6), ("block-e", "impact.10", None, 0.5))
cut("ogrebane", ("anvil-a", "metal3", None, 0.5), ("anvil-b", "metal4", None, 0.5), ("anvil-c", "metal5", None, 0.5), ("anvil-d", "metal9", None, 0.45), ("anvil-f", "metal1", None, 0.4))
cut("rpg80", ("coins-a", "item_coins_01", None, 0.35), ("coins-b", "item_coins_03", None, 0.45), ("coins-c", "item_coins_04", None, 1.4), ("coins-d", "item_coins_02", None, 0.55), ("gem", "item_gem_02", None, 0.2), ("buckle", "lock_02", None, 0.35), ("chain-b", "chain_02", None, 0.45), ("chain-c", "chain_03", None, 0.85),
    ("stone-drop", "item_stone_01", None, 0.5))
cut("kenney", ("pot-a", "metalPot1", None, 0.5), ("pot-b", "metalPot3", None, 0.8), ("pot-c", "metalPot2", None, 0.85), ("clasp", "metalClick", None, 0.2), ("chop", "chop", None, 0.23))
cut("rpgpack", ("whip-a", "swing2", None, 0.14), ("whip-b", "swing3", None, 0.13), ("whip-c", "swing", None, 0.2), ("hide", "cloth-heavy", None, 0.35), ("mail-a", "chainmail1", None, 0.5), ("mail-b", "chainmail2", None, 0.7), ("harness", "armor-light", None, 0.45), ("bottle", "bottle", None, 0.42))
cut("accessory", ("spoon-on-wood", "wood-bowl-drop-metal-spoon-01", None, 0.7), ("wood-on-wood", "wood-bowl-hit-wood-spoon-01", None, 0.25), ("bone-roll", "dice-two-roll-02", None, 0.6), ("bone-roll-b", "die-one-roll-03", None, 0.7), ("bones", "dice-many-roll-01", None, 1.1),
    ("vial-roll", "vial-glass-small-drop-02", None, 0.5), ("pour-a", "coins-shake-08", None, 1.0), ("pour-b", "coin-spin-fall-01", 0.3, 1.1), ("chest-lock", "keyhole-lockbox-unlock-05", None, 0.35))
cut("coins", ("coin-b", "coin.11", None, 0.5), ("coin-c", "coin.5", None, 0.5))
cut("dings", ("ding-a", "ding.1", None, 2.6), ("ding-b", "ding.2", None, 2.1), ("ding-c", "ding.3", None, 2.0))
cut("sack")
cut("metal", ("clink-a", "clink1_0", None, 0.3), ("clink-b", "clink2", None, 0.25), ("clink-c", "clink3", None, 0.28), ("bing", "bing1", None, 0.65), ("bong", "bong1", None, 2.0))


def find(root):
    """file name without its extension(s) and its folder -> path"""
    out = {}
    for folder, _, files in os.walk(root):
        if "__MACOSX" in folder:
            continue
        for f in files:
            base, ext = os.path.splitext(f)
            if ext.lower() in (".wav", ".ogg", ".flac", ".aif", ".mp3"):
                base = base.removesuffix(".mp3")
                out[(os.path.relpath(folder, root).split(os.sep)[0], base)] = os.path.join(folder, f)
    return out


def one(args):
    name, path, start, length = args
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    if start is None:
        a = int(np.argmax(np.abs(x) > 0.08 * np.abs(x).max()))
    else:
        a = int(start * SR)
    a = max(0, a - 88)
    x = x[a: a + int(length * SR)].copy()
    x -= x.mean()
    k = min(len(x) // 4, int(0.02 * SR))
    x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    x[:44] *= np.linspace(0, 1, 44)
    sf.write(os.path.join(OUT, name + ".flac"), x / np.abs(x).max() * 0.89, SR, subtype="PCM_16")
    return name, a / SR, len(x) / SR


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--from", dest="root", required=True)
    root = ap.parse_args().root
    files = find(root)
    jobs = []
    for name, (pack, file, start, length) in S.items():
        hits = [p for (folder, base), p in files.items() if base == file and folder.startswith(PACKS[pack][0])]
        assert len(hits) == 1, (name, file, hits)
        jobs.append((name, hits[0], start, length))
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".flac") and f[:-5] not in S:
            os.remove(os.path.join(OUT, f))
    with Pool(4) as pool:
        done = {n: (a, d) for n, a, d in pool.map(one, jobs, chunksize=4)}
    lines = ["# Where the slices come from", "",
             "Every pack below is CC0 (public domain) on OpenGameArt; each license page was read on 2026-12-31. The license asks for no credit; the names are here so each sound can be traced.",
             "Written by `src/cut.py`, which also holds the cuts. Each slice is mono, 44.1 kHz, 16 bits, its peak at -1 dB.", ""]
    for pack, (folder, page, who) in PACKS.items():
        rows = [n for n in S if S[n][0] == pack]
        if rows:
            lines += [f"## {PAGE}{page}", "", f"By {who}. CC0.", "", "| Slice | Recording | From (s) | Length (s) |", "|---|---|---|---|"]
            lines += [f"| {n} | {S[n][1]} | {done[n][0]:.2f} | {done[n][1]:.2f} |" for n in rows] + [""]
    with open(os.path.join(OUT, "SOURCES.md"), "w") as f:
        f.write("\n".join(lines))
    print(len(S), "slices")
