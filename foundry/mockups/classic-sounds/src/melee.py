"""Melee: each number is a different weapon's strike. A result glances off, bites, or cleaves. Recorded strikes; a low thump under the blows."""
from takes import blow, push, take
from tools import mix, room

BANKS = {}


def heroes(work):
    c, ring = {}, {}
    # Spear shaft, two shafts, mace on a shaft, seax on an axe, sword on sword, dagger on an axe: dull to bright.
    c["step1"] = mix(0.2, (0, take("spear-haft-blade", -5, 0.2, lo=150, hi=2600, fall=0.05), 0), (0, take("club-a", 0, 0.12, lo=170, hi=1500), -8))
    c["step2"] = mix(0.2, (0, take("haft-on-haft", 0, 0.2, lo=200, hi=5000, fall=0.06), 0), (0, take("club-c", 4, 0.1, lo=200, hi=2500), -10))
    c["step3"] = mix(0.2, (0, take("mace-haft-a", 1, 0.2, lo=250, fall=0.06), 0))
    c["step4"] = mix(0.2, (0, take("seax-axe", -1, 0.2, fall=0.06), 0), (0, take("sabre-haft", 3, 0.08, lo=400), -9))
    c["step5"] = mix(0.2, (0, take("sword-katana", -1, 0.2, fall=0.055), 0))
    c["step6"] = mix(0.2, (0, take("dagger-axe", -3, 0.2, hi=9000), 0), (0.004, take("sabre-sword-high", 0, 0.19, hi=10000, fall=0.05), -3))
    # Bane: the parry fails; the shaft is knocked aside and drops.
    c["bane"] = mix(0.33, (0, take("sword-haft", -4, 0.3, lo=200, hi=3200, fall=0.08), 0), (0.105, take("haft-drop", -3, 0.2, lo=200, hi=2500), -5), (0.2, take("haft-drop", 1, 0.12, lo=250, hi=2200), -12))
    # Exploding 12: two swords meet edge to edge, as hard as they can.
    c["explode"] = mix(0.76, (0, push(take("sabre-katana", -3, 0.7, hi=8000), 5), 0), (0.002, take("clash-short", -5, 0.6, lo=250, hi=8000), -4), (0, take("knives-ring", -8, 0.74, lo=400), -3), (0, push(take("axe-sword-low", 0, 0.4, lo=180), 5), 0), (0, blow(1.2), -1))
    ring["explode"] = 0.2
    # Tier 1: glances off. The edge skids along the other blade and goes wide.
    c["tier1"] = mix(0.58, (0, take("hilt-skid", -4, 0.5, hi=8000), 0), (0.018, take("scrape-long", -3, 0.42, lo=500, hi=7500, fall=0.12, rise=0.02), -3), (0, take("mace-haft-c", 0, 0.25, lo=180), 0), (0, take("club-a", 0, 0.2, lo=130), -3))
    ring["tier1"] = 0.16
    # Tier 2: bites. Through the leather and into what is under it; the blade stays in.
    c["tier2"] = room(mix(1.15, (0, push(take("axe-sword-low", -3, 0.7, lo=150), 7), 0), (0, blow(), -2), (0.004, take("break-long", -4, 0.6, lo=220, fall=0.13), -4), (0.02, take("wet-a", -2, 0.3, lo=200, hi=6500, fall=0.12), -6), (0, take("clash-ring", -7, 1.1, lo=400, fall=-0.4), -4)), -20)
    ring["tier2"] = 0.3
    # Tier 3: cleaves. Steel, then the crunch of armour, wood and body, then mail rings falling.
    c["tier3"] = room(mix(1.95, (0, push(take("axe-katana", -4, 0.9, lo=150), 8), 0), (0, push(take("axe-sword-mid", -6, 0.9, lo=150), 5), -2), (0, blow(0.85), 0), (0.022, push(take("splinter-b", -3, 0.6, lo=220, fall=0.16), 5), -3), (0.03, take("wet-b", -2, 0.45, lo=200, hi=6500, fall=0.15), -5),
                           (0, take("knives-long", -9, 1.9, lo=300, fall=-2.2), 4), (0.13, take("mail-a", 3, 0.5, lo=500), -11)), -19)
    ring["tier3"] = 0.5
    # Critical 1: three parries, faster and higher, then the blow that gets through.
    hit = 0.31
    c["crit"] = room(mix(2.45, (0, take("sword-katana-high", -4, 0.3), 4), (0.115, take("sabre-katana-b", -2, 0.3), 3), (0.215, take("seax-sword", -1, 0.25), 3),
                          (hit, push(take("spear-spear", -5, 1.6, lo=150), 8), 0), (hit, push(take("axe-sword-b", -7, 0.9, lo=150), 6), -1), (hit, blow(0.8), 1), (hit + 0.02, push(take("splinter-a", -3, 0.42, lo=220, fall=0.16), 6), -3), (hit + 0.03, take("wet-c", -2, 0.45, lo=200, hi=6500, fall=0.15), -5),
                          (hit, take("knives-long-b", -7, 2.1, lo=300, fall=-2.2), 6), (hit, take("clash-ring-b", -8, 1.5, lo=300), -4)), -19)
    ring["crit"] = 0.9
    # Critical 2: blade slides down blade, two short parries, then the blow.
    hit = 0.42
    c["crit2"] = room(mix(2.5, (0, take("sabre-sword", -4, 0.4), 0), (0.01, take("scrape-long-b", -2, 0.26, lo=600, rise=0.02), -7), (0.2, take("sabre-katana-c", -1, 0.25), 0), (0.3, take("seax-sword-b", 0, 0.25), 1),
                           (hit, push(take("axe-katana-b", -6, 1.0, lo=150), 8), 0), (hit, push(take("mace-axe-haft", -4, 0.7, lo=150), 6), -2), (hit, blow(0.75), 1), (hit + 0.02, push(take("splinter-c", -4, 0.55, lo=220, start=0.36, fall=0.16), 5), -3), (hit + 0.03, take("wet-f", -2, 0.45, lo=200, hi=6500, fall=0.15), -5),
                           (hit, take("knives-ring", -9, 2.05, lo=300, fall=-2.2), 6)), -19)
    ring["crit2"] = 1.0
    # Damage: the blade is in, and it hurts.
    c["damage"] = mix(0.66, (0, push(take("axe-hilt", -5, 0.5, lo=150), 6), -1), (0, blow(1.1), -2), (0.004, push(take("break-wood-a", -4, 0.3, lo=220), 5), -1), (0.02, take("wet-d", -1, 0.26, lo=200, hi=6000), -4), (0.09, take("wet-e", -3, 0.4, lo=300, hi=5000, fall=0.12), -10))
    ring["damage"] = 0.18
    return c, ring


def enemies(work):
    c, ring = {}, {}
    # Club, bone, broken shaft, axe back, mace, mace on iron: all lower than the heroes'.
    c["step1"] = mix(0.2, (0, take("club-b", 1, 0.2, lo=170, hi=1200, fall=0.05), 0), (0, take("spear-haft-knock", -9, 0.15, lo=200, hi=1200), -6))
    c["step2"] = mix(0.2, (0, take("seax-haft", -4, 0.2, lo=220, hi=2200, fall=0.06), 0), (0.0, take("mace-haft-b", -7, 0.15, lo=250, hi=1800), -5))
    c["step3"] = mix(0.2, (0, take("haft-crack", -5, 0.2, lo=250, hi=3200, fall=0.06), 0))
    c["step4"] = mix(0.2, (0, take("sabre-haft-low", -3, 0.2, lo=250, hi=5000, fall=0.06), 0), (0, take("spear-haft-heavy", -4, 0.15, lo=250), -6))
    c["step5"] = mix(0.2, (0, take("mace-axe", -7, 0.2, lo=250, fall=0.055), 0))
    c["step6"] = mix(0.2, (0, take("mace-sword", -7, 0.2, lo=300, fall=0.055), 0), (0, take("sabre-haft", -4, 0.12, lo=300), -6))
    # Bane: the axe turns in the hand and its shaft cracks.
    c["bane"] = mix(0.34, (0, take("spear-haft-heavy", -7, 0.32, lo=200, hi=1700, fall=0.09), 0), (0.004, take("crack-dry", -11, 0.3, lo=250, hi=2200), -5), (0.12, take("spear-haft-knock", -8, 0.2, lo=230, hi=2000), -7))
    # Exploding 12: a mace on a drawn sword.
    c["explode"] = mix(0.8, (0, push(take("mace-spear-b", -5, 0.75, lo=200), 7), 0), (0, take("mace-sword-b", -7, 0.8, lo=250), -3), (0, blow(0.9), -4), (0, take("clash-ring", -12, 0.8, lo=300, fall=-0.4), -4))
    ring["explode"] = 0.22
    # Tier 1: the maul goes wide and drags down the wall.
    c["tier1"] = mix(0.6, (0, take("mace-haft-c", -8, 0.4, lo=200), 0), (0.012, take("scrape-low", -4, 0.5, lo=250, hi=5000, fall=0.18, rise=0.02), -1), (0, take("club-b", 0, 0.25, lo=170), -5))
    ring["tier1"] = 0.2
    # Tier 2: the mace lands and something gives.
    c["tier2"] = room(mix(1.15, (0, push(take("mace-spear", -8, 1.0, lo=150), 8), 0), (0, blow(0.8), 0), (0.006, push(take("splinter-d", -3, 0.5, lo=200, fall=0.13), 5), -3), (0.03, take("wet-c", -6, 0.55, lo=200, hi=5000, fall=0.14), -5), (0, take("axe-hilt-b", -9, 0.8, lo=200), -5), (0, take("clash-ring-b", -13, 1.1, lo=200, fall=-1.0), 0)), -18)
    ring["tier2"] = 0.32
    # Tier 3: the great axe comes down through shield and shoulder.
    c["tier3"] = room(mix(2.0, (0, push(take("mace-seax", -10, 1.4, lo=140), 9), 0), (0, push(take("axe-sword-b", -11, 1.2, lo=140), 6), -2), (0, blow(0.7), 2), (0.024, push(take("splinter-e", -6, 0.5, lo=200, fall=0.17), 6), -2), (0.05, take("wet-e", -5, 0.65, lo=200, hi=5000, fall=0.17), -5), (0, take("knives-ring", -16, 1.95, lo=200, fall=-2.4), 5), (0.16, take("mail-a", -6, 0.7, lo=300), -11)), -16)
    ring["tier3"] = 0.55
    # Critical 1: two slow blows on the guard, then the one that breaks it.
    hit = 0.36
    c["crit"] = room(mix(2.5, (0, take("mace-sabre", -7, 0.4, lo=200), 1), (0.18, take("mace-katana", -6, 0.35, lo=200), 1),
                          (hit, push(take("spear-spear-b", -11, 1.6, lo=140), 9), 0), (hit, push(take("mace-axe-haft", -10, 1.0, lo=140), 7), -1), (hit, blow(0.65), 3), (hit + 0.02, push(take("splinter-b", -7, 0.8, lo=200, fall=0.18), 6), -2), (hit + 0.05, take("wet-b", -5, 0.53, lo=200, hi=5000, fall=0.17), -5),
                          (hit, take("knives-long", -15, 2.1, lo=200, fall=-2.4), 5)), -16)
    ring["crit"] = 0.95
    # Critical 2: the axe is dragged off the stone, one blow on the guard, then through it.
    hit = 0.46
    c["crit2"] = room(mix(2.5, (0, take("axe-sword", -8, 0.4, lo=200), 1), (0.02, take("scrape-low", -7, 0.3, lo=250, hi=4500), -3), (0.24, take("mace-spear-b", -9, 0.3, lo=200), 1),
                           (hit, push(take("axe-katana", -11, 1.4, lo=140), 9), 0), (hit, push(take("mace-spear", -12, 1.2, lo=140), 7), -1), (hit, blow(0.6), 3), (hit + 0.02, push(take("splinter-a", -8, 0.55, lo=200, fall=0.18), 6), -2), (hit + 0.05, take("wet-f", -6, 0.56, lo=200, hi=5000, fall=0.17), -5),
                           (hit, take("knives-long-b", -16, 2.0, lo=200, fall=-2.4), 5)), -16)
    ring["crit2"] = 1.05
    # Damage: the mace again, short, and a crunch.
    c["damage"] = mix(0.68, (0, push(take("mace-axe-haft", -7, 0.6, lo=170), 7), 0), (0, blow(0.9), -2), (0.004, push(take("break-wood-b", -6, 0.4, lo=220), 5), -1), (0.02, take("wet-a", -5, 0.33, lo=250, hi=5000), -3))
    ring["damage"] = 0.2
    return c, ring
