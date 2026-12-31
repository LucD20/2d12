"""Loot: each number is a thing that turns once in the air and lands on wood or stone. Recorded things; a tuned glass over the Critical."""
from takes import blow, fwip, push, take
from tools import mix, room, struck

BANKS = {}
GLASS = (1.0, 2.32, 4.25)       # a wine glass tapped: the rim's first three modes


def glass(f, tau, dur, seed):
    return struck(f, GLASS, tau, dur, slope=0.8, tilt=0.9, contact=0.5, split=0.0015, seed=seed)


def heroes(work):
    c, ring = {}, {}
    # A leather pouch, a wooden bowl, a buckle, a knife, coins, a gem: each lands brighter than the last.
    c["step1"] = mix(0.2, (0, take("boot-jump", 2, 0.18, lo=160, hi=1500, fall=0.05), 0), (0, take("hide", 0, 0.16, lo=250, hi=1800), -7))
    c["step2"] = mix(0.2, (0, take("board-high", 4, 0.2, lo=200, hi=4200), 0), (0.002, take("wood-on-wood", -5, 0.2, hi=5000), -9), (0.07, take("wood-on-wood", -3, 0.12, hi=4000), -17))
    c["step3"] = mix(0.2, (0, take("buckle", -5, 0.2, lo=250, hi=6000, fall=0.07), 0), (0.045, take("clasp", -7, 0.1, hi=6500), -9), (0, take("harness", 0, 0.08, lo=300, hi=2500, fall=0.02), -13))
    c["step4"] = mix(0.2, (0, take("clink-a", 0, 0.2, fall=0.07), 0), (0.06, take("clink-c", 1, 0.14, fall=0.05), -5), (0, take("spoon-on-wood", -6, 0.08, hi=3000), -9))
    c["step5"] = mix(0.2, (0, take("coins-b", 1, 0.2, fall=0.06), 0), (0.028, take("coin-c", -5, 0.15, fall=0.04), -4))
    c["step6"] = mix(0.2, (0, take("glass-tap", 0, 0.2, fall=0.05), 0), (0, take("gem", 5, 0.15), -3), (0.05, take("gem", 8, 0.12, fall=0.03), -12))
    # Bane: an empty bottle lands and rolls.
    c["bane"] = mix(0.34, (0, take("bottle", -2, 0.3, lo=200, hi=2600, fall=0.09), 0), (0, take("board", 0, 0.2, lo=200, hi=2000), -5), (0.13, take("vial-roll", -7, 0.2, lo=300, hi=3000), -7))
    # Exploding 12: the purse bursts.
    c["explode"] = mix(0.78, (0, take("body-a", 3, 0.25, lo=170), -4), (0, take("coins-d", 0, 0.55), 0), (0.004, take("coin-b", -6, 0.5), -5), (0.06, take("coins-b", -2, 0.5), -3), (0.16, take("coins-a", 1, 0.35), -7), (0.27, take("coins-b", 3, 0.4), -12))
    ring["explode"] = 0.25
    # Tier 1: a plain knife turns over and rattles on the boards.
    c["tier1"] = mix(0.58, (0, fwip("whip-a", 3), -3), (0.07, take("spoon-on-wood", -3, 0.46, hi=7000), 0), (0.07, take("board", 0, 0.2, lo=150), 0))
    ring["tier1"] = 0.16
    # Tier 2: a good sword falls flat on stone, and its ring is left over.
    c["tier2"] = room(mix(1.15, (0, fwip("whip-b", 0), 2), (0.08, push(take("body-c", 0, 0.5, lo=130), 5), -1), (0.08, blow(), -2), (0.08, take("steel-cup", -4, 1.05, lo=300), 1), (0.085, take("crate-fall", -3, 0.8, lo=300), -6), (0.085, take("harness", 0, 0.4, lo=250), -8)), -19)
    ring["tier2"] = 0.35
    # Tier 3: a whole suit of mail and plate comes down; coins run out of it.
    c["tier3"] = room(mix(2.0, (0, fwip("whip-c", -2, dur=0.14), 4), (0.1, push(take("body-b", 0, 0.5, lo=110), 7), 0), (0.1, blow(0.85), 1), (0.1, take("clatter", 0, 0.8, lo=200, fall=0.35), -1), (0.1, take("mail-b", 0, 0.7, lo=250), -4), (0.1, take("steel-cup", -9, 1.8, lo=250), 2),
                           (0.36, take("coins-c", 0, 1.4, fall=0.7), 1), (0.5, take("pour-a", -4, 1.2, fall=0.5), -10)), -17)
    ring["tier3"] = 0.6
    # Critical 1: the rare find. It lands heavy, and a tapped glass rings over it (B5 and the F#6 above).
    land = 0.12
    c["crit"] = room(mix(2.45, (0, fwip("whip-c", 0, dur=0.15), 5), (land, push(take("body-b", -2, 0.55, lo=100), 8), 0), (land, blow(0.8), 2), (land, take("scatter", 0, 0.5, lo=250, fall=0.2), -4), (land, take("mail-a", -2, 0.5, lo=250), -5),
                          (land + 0.03, take("glass-tap", -7, 0.3), -7), (land + 0.03, glass(987.8, 0.7, 2.2, 5), -5), (land + 0.03, glass(1480.0, 0.55, 2.2, 6), -10), (land + 0.03, take("ding-b", -8.96, 2.2, lo=700), -4)), -18)
    ring["crit"] = 0.8
    # Critical 2: a chest springs open, the find lands, a higher glass, and gold keeps running out.
    land = 0.27
    c["crit2"] = room(mix(2.5, (0, take("chest-lock", -1, 0.3, lo=200), 0), (0.0, take("buckle", -3, 0.3), 1), (0.15, fwip("whip-c", 2, dur=0.14), -2), (land, push(take("body-c", -3, 0.6, lo=100), 8), 0), (land, blow(0.75), 2), (land, take("pot-a", -1, 0.5, lo=250), -5),
                           (land, take("coins-c", -1, 1.4, fall=0.45), -4), (land + 0.03, take("gem", 0, 0.2), -7), (land + 0.03, glass(1174.7, 0.7, 2.1, 7), -5), (land + 0.03, glass(1760.0, 0.55, 2.1, 8), -10), (land + 0.25, take("pour-b", 0, 1.1, fall=0.5), -13)), -18)
    ring["crit2"] = 0.95
    # Damage: a hatchet lands blade first in the table.
    c["damage"] = mix(0.68, (0, push(take("chop", -3, 0.27, lo=130), 7), 0), (0, blow(1.0), -2), (0, take("club-c", 1, 0.35, lo=140), -3), (0.003, take("clink-b", -6, 0.36), -7), (0.02, take("pot-break", 2, 0.4, lo=300), -10), (0.1, take("spoon-on-wood", -8, 0.5, start=0.1, fall=0.15), -15))
    ring["damage"] = 0.2
    return c, ring


def enemies(work):
    c, ring = {}, {}
    # A hide sack, a bone, a cracked pot, an iron scrap, a length of chain, a hook.
    c["step1"] = mix(0.2, (0, take("hide", -5, 0.18, lo=170, hi=1100, fall=0.06), -2), (0, take("board", -5, 0.18, lo=170, hi=1100, fall=0.04), 0))
    c["step2"] = mix(0.2, (0, take("bone-knock", -9, 0.2, lo=200, hi=3200, fall=0.05), 0), (0.06, take("bone-knock", -7, 0.13, lo=200, hi=2600, fall=0.03), -10))
    c["step3"] = mix(0.2, (0, take("crock-b", -5, 0.2, lo=220, hi=4500, fall=0.05), 0), (0.04, take("crock", -9, 0.16, hi=5000, fall=0.05), -8))
    c["step4"] = mix(0.2, (0, take("scrap", -4, 0.2, lo=250, hi=5500, fall=0.06), 0), (0.03, take("clatter-b", -9, 0.17, lo=250, hi=4500, fall=0.05), -9))
    c["step5"] = mix(0.2, (0, take("chain-b", -13, 0.2, lo=300, hi=7000, fall=0.055), 0), (0, take("pot-a", -8, 0.1, lo=300, fall=0.03), -7))
    c["step6"] = mix(0.2, (0, take("nail", -4, 0.2, lo=400, fall=0.06), 0), (0, take("clasp", -3, 0.15), -3))
    # Bane: the pot was empty, and now it is broken.
    c["bane"] = mix(0.34, (0, take("pot-break", -7, 0.3, lo=200, hi=1700, fall=0.08), 0), (0, take("board", -3, 0.2, lo=220, hi=1500), -5), (0.12, take("shards", -14, 0.2, lo=300, hi=2600), -8))
    # Exploding 12: a jar smashes and bones run out of it.
    c["explode"] = mix(0.8, (0, push(take("stone-drop", -2, 0.4, lo=150), 5), 0), (0, take("crock", -4, 0.5, lo=250), 0), (0, take("junk", -3, 0.5, lo=200, hi=4500, fall=0.12), -3), (0, blow(0.9), -3), (0.07, take("bone-roll-b", -8, 0.72, lo=250), -1), (0.16, take("bone-roll", -11, 0.6, lo=250), -5))
    ring["explode"] = 0.25
    # Tier 1: a bag of old bones is tipped out.
    c["tier1"] = mix(0.6, (0, fwip("whip-a", -4, 3000, 0.12, "bone-roll-b", -9), -1), (0.075, take("bones", -9, 0.5, lo=250, hi=5000, fall=0.22), 0), (0.075, take("hide", -4, 0.3, lo=150, hi=1500), 0), (0.075, blow(0.9), -4), (0.075, take("bone-knock", -11, 0.3, lo=200), -2))
    ring["tier1"] = 0.22
    # Tier 2: a rusted helmet drops and rocks on the stone.
    c["tier2"] = room(mix(1.15, (0, fwip("whip-b", -5, 3000, 0.12, "bone-roll-b", -9), 2), (0.085, push(take("scrap-low", -2, 0.45, lo=130), 6), -1), (0.085, blow(0.85), 1), (0.085, take("pot-b", -8, 1.0, lo=200, hi=5500), 0), (0.1, take("chain-c", -13, 1.0, lo=300, fall=0.4), -9)), -17)
    ring["tier2"] = 0.4
    # Tier 3: an iron cage full of scrap comes down.
    c["tier3"] = room(mix(2.0, (0, fwip("whip-c", -7, 2500, 0.18, "bone-roll-b", -11), 5), (0.11, push(take("body-b", -6, 0.7, lo=110), 8), 0), (0.11, blow(0.7), 2), (0.11, take("clatter", -7, 1.2, lo=200, hi=6000, fall=0.45), 0), (0.2, take("pot-c", -10, 1.4, lo=200, hi=5000), -5), (0.4, take("chain-c", -14, 1.6, lo=300, fall=0.6), -7), (0.11, take("steel-cup", -19, 1.85, lo=170, fall=1.2), 0)), -15)
    ring["tier3"] = 0.65
    # Critical 1: the cursed find. A heavy landing, and a glass that is cracked and low.
    land = 0.13
    c["crit"] = room(mix(2.5, (0, fwip("whip-c", -5, 2800, 0.18, "bone-roll-b", -10), 6), (land, push(take("body-b", -8, 0.8, lo=100), 9), 0), (land, blow(0.65), 2), (land, take("scatter", -8, 0.9, lo=200, hi=6000, fall=0.3), -3), (land + 0.02, take("ding-a", -16, 2.3, lo=200), -4), (land + 0.02, take("ding-a", -15.3, 2.3, lo=200), -7),
                          (land + 0.25, take("chain-c", -14, 1.6, lo=300, fall=0.5), -11)), -15)
    ring["crit"] = 0.85
    # Critical 2: chain off the lid, the lid falls, a lower cracked glass, bones.
    land = 0.33
    c["crit2"] = room(mix(2.5, (0, take("chain-b", -12, 0.4, lo=300), 2), (0, take("chest-lock", -7, 0.35, lo=200), 5), (land, push(take("body-c", -8, 0.9, lo=100), 9), 0), (land, blow(0.6), 2), (land, take("clatter-b", -9, 1.0, lo=200, hi=6000), -3), (land + 0.02, take("ding-c", -21, 2.1, lo=180), -4), (land + 0.02, take("ding-c", -20.2, 2.1, lo=180), -8),
                           (land + 0.22, take("bone-roll", -10, 1.0, lo=300), -9)), -15)
    ring["crit2"] = 1.05
    # Damage: a crock of old iron comes down on a hand.
    c["damage"] = mix(0.68, (0, push(take("club-c", -4, 0.45, lo=170), 7), -1), (0, take("crock-b", -4, 0.5, lo=250), -2), (0.0, take("pot-break-b", -6, 0.5, lo=250), -2), (0.03, take("iron-hit", -8, 0.5, lo=250), -5))
    ring["damage"] = 0.2
    return c, ring
