"""Armory: every cue is a thing struck, dropped or scraped. No melody. Struck bodies are modal synthesis; the drums under the blows are soundfont recordings."""
from tools import (BAR, BELL, DISC, WOOD, Notes, burst, hp, lp, mix, plate, rings, room, scrape, struck, thump)

BANKS = {"drum": (9, 0, [36, 41, 43], 1.6), "taiko": (0, 116, range(36, 56), 1.6)}


def knock(f, tau=0.028, dur=0.2, seed=1, contact=0.9, click=3000):
    """Wood on wood."""
    return mix(dur, (0, struck(f, WOOD, tau, dur, slope=0.9, tilt=0.7, contact=contact, seed=seed), 0), (0, burst(0.03, 0.005, 500, click, seed), -10))


def blade(f, tau, dur, seed=1, contact=0.25, tilt=0.35):
    """A sword's edge struck: a long thin bar, each mode split in two."""
    return struck(f, BAR, tau, dur, slope=0.45, tilt=tilt, contact=contact, split=0.004, seed=seed)


def shield(f, tau, dur, seed=1, contact=0.7, tilt=0.45):
    """An iron-faced shield: the dense modes of a plate."""
    return struck(f, plate(), tau, dur, slope=0.55, tilt=tilt, contact=contact, split=0.006, seed=seed)


def rusty(f, tau, dur, seed=1, contact=0.8):
    """Thick, pitted iron: a plate that dies fast, with grit on it."""
    return mix(dur, (0, struck(f, plate(1.0, 0.83, 18), tau, dur, slope=0.8, tilt=0.6, contact=contact, split=0.011, seed=seed), 0),
               (0, burst(min(dur, 0.2), 0.03, 700, 3800, seed), -13))


def church(f, tau, dur, seed=1, contact=1.0, crack=0.003):
    """A bell: hum, prime, minor third, fifth, nominal."""
    return struck(f, BELL, tau, dur, slope=0.75, contact=contact, split=crack, seed=seed, amps=(0.55, 0.9, 0.75, 0.35, 1.0, 0.3, 0.3, 0.4, 0.25, 0.12))


def heroes(work):
    r = Notes(work, BANKS)
    c, ring = {}, {}
    # Six small things on a table, each brighter than the last.
    c["step1"] = mix(0.2, (0, burst(0.12, 0.016, 120, 900, 4), 0), (0, thump(210, 130, 0.03, 0.2, contact=1.5), -4), (0, burst(0.02, 0.004, 700, 1600, 5), -10))
    c["step2"] = knock(520, 0.026, seed=6, contact=0.8)
    c["step3"] = mix(0.2, (0, knock(720, 0.018, seed=7, contact=0.6), -2), (0.004, struck(1350, (1, 1.62, 2.41, 3.3), 0.022, 0.15, contact=0.4, seed=8), 0), (0.030, struck(1490, (1, 1.58, 2.5), 0.014, 0.1, contact=0.4, seed=9), -8))
    c["step4"] = mix(0.2, (0, rings(9, 0.018, 1900, 3600, 0.19, 0.013, seed=3), 0), (0, burst(0.03, 0.006, 400, 1500, 3), -9))
    c["step5"] = mix(0.2, (0, blade(1180, 0.06, 0.2, seed=11, contact=0.16, tilt=-0.1), 0), (0, burst(0.012, 0.003, 1500, 6000, 11), -10))
    c["step6"] = mix(0.2, (0, struck(3150, DISC, 0.055, 0.2, slope=0.4, tilt=0.35, contact=0.12, split=0.006, seed=12), 0), (0.052, struck(3220, DISC, 0.03, 0.14, tilt=0.4, contact=0.12, seed=13), -9))
    # Bane: something falls on the boards and rocks once.
    c["bane"] = mix(0.32, (0, thump(150, 88, 0.045, 0.3, contact=3), -6), (0, knock(285, 0.035, 0.3, seed=14, contact=1.6, click=1500), 0), (0.105, knock(320, 0.025, 0.2, seed=15, contact=1.6, click=1500), -6), (0.165, knock(340, 0.02, 0.15, seed=16, contact=1.8, click=1200), -15))
    # Exploding 12: steel on steel, hard, with a spark of the edge.
    c["explode"] = mix(0.75, (0, blade(930, 0.2, 0.75, seed=17, tilt=0.25), 0), (0.003, blade(1210, 0.15, 0.7, seed=18, tilt=0.3), -4), (0, burst(0.05, 0.008, 1200, 7000, 17), -5), (0, r("drum", 43), -5))
    ring["explode"] = 0.2
    # Tier 1: the edge meets the shield flat and skids off.
    c["tier1"] = mix(0.55, (0, knock(390, 0.02, 0.2, seed=19), -3), (0, blade(820, 0.05, 0.4, seed=20, contact=0.5), -9), (0.012, scrape(0.3, 3300, 1500, seed=21, body=blade(1500, 0.04, 0.2, seed=22)), -1))
    ring["tier1"] = 0.15
    # Tier 2: a sword blow that lands: the body under it, the edge ringing over it.
    c["tier2"] = room(mix(1.1, (0, r("drum", 41), -2), (0, burst(0.12, 0.02, 350, 3600, 23), -2), (0, blade(610, 0.26, 1.1, seed=24, contact=0.3, tilt=0.2), 2), (0.006, rings(10, 0.03, 1900, 4200, 0.4, 0.014, seed=25), -12)), -18)
    ring["tier2"] = 0.3
    # Tier 3: a heavy blow on a shield, then the mail settles.
    c["tier3"] = room(mix(1.9, (0, r("taiko", 41), -2), (0, r("drum", 36), -5), (0, burst(0.2, 0.035, 300, 3000, 26), -2), (0, shield(196, 0.5, 1.9, seed=27, contact=0.45, tilt=0.2), 3), (0.004, blade(520, 0.4, 1.8, seed=28), -3),
                           (0.05, rings(36, 0.11, 1500, 3900, 1.0, 0.016, seed=29), -13)), -17)
    ring["tier3"] = 0.45
    # Critical 1: the same blow, larger, and a bell struck with it.
    c["crit"] = room(mix(2.45, (0, r("taiko", 38), -2), (0, r("drum", 36), -5), (0, burst(0.25, 0.04, 300, 3400, 30), -2), (0, shield(165, 0.5, 2.4, seed=31, contact=0.45, tilt=0.2), 0), (0, blade(740, 0.4, 2.0, seed=32), -5),
                          (0.012, church(392, 0.9, 2.4, seed=33), 1), (0.06, rings(30, 0.1, 1700, 4200, 1.0, 0.016, seed=34), -16)), -17)
    ring["crit"] = 0.7
    # Critical 2: blade meets blade, slides down its length, then the blow and the bell.
    hit = 0.27
    c["crit2"] = room(mix(2.5, (0, blade(1080, 0.16, 0.6, seed=35), -5), (0, r("drum", 43), -7), (0.02, scrape(0.27, 1700, 4600, seed=36, body=blade(1080, 0.1, 0.25, seed=35), rise=0.02), -8),
                           (hit, r("taiko", 39), -2), (hit, r("drum", 36), -5), (hit, burst(0.25, 0.04, 300, 3400, 37), -2), (hit, shield(175, 0.48, 2.2, seed=38, contact=0.45, tilt=0.2), 0), (hit, blade(660, 0.4, 2.0, seed=39), -4),
                           (hit + 0.012, church(440, 0.85, 2.2, seed=40), 0)), -17)
    ring["crit2"] = 0.95
    # Damage: the edge bites wood and leather.
    c["damage"] = mix(0.65, (0, r("drum", 41), -2), (0, knock(260, 0.05, 0.4, seed=41, contact=1.2), -2), (0, burst(0.1, 0.018, 400, 3800, 42), 0), (0, blade(700, 0.09, 0.6, seed=43), -4))
    ring["damage"] = 0.18
    return c, ring


def enemies(work):
    r = Notes(work, BANKS)
    c, ring = {}, {}
    bone = lambda f, tau=0.03, dur=0.2, seed=1: mix(dur, (0, struck(f, (1.0, 1.93, 3.07, 4.6), tau, dur, slope=0.8, tilt=0.8, contact=0.7, seed=seed), 0), (0, burst(0.02, 0.004, 700, 3000, seed), -12))
    # Club, hide, bone, chain, rusted iron, a hook: brighter each time, never as bright as the heroes' six.
    c["step1"] = mix(0.2, (0, thump(140, 78, 0.04, 0.2, contact=2.5), -5), (0, burst(0.08, 0.014, 200, 800, 50), 0), (0, struck(290, WOOD, 0.02, 0.15, contact=1.5, seed=50), -3))
    c["step2"] = mix(0.2, (0, knock(215, 0.032, seed=51, contact=1.8, click=900), 0), (0, burst(0.05, 0.012, 150, 700, 51), -8))
    c["step3"] = bone(560, 0.028, seed=52)
    c["step4"] = mix(0.2, (0, rings(8, 0.026, 1050, 2000, 0.19, 0.017, seed=53, contact=0.4), 0), (0, knock(250, 0.02, seed=53, contact=1.5), -7))
    c["step5"] = rusty(610, 0.05, 0.2, seed=54, contact=0.55)
    c["step6"] = mix(0.2, (0, struck(1320, (1, 1.41, 2.21, 2.98), 0.05, 0.2, tilt=0.35, contact=0.3, split=0.013, seed=55), 0), (0, burst(0.03, 0.007, 900, 3800, 55), -8))
    # Bane: a bone cracks and its halves fall.
    c["bane"] = mix(0.34, (0, thump(110, 62, 0.05, 0.3, contact=3), -6), (0, bone(330, 0.03, 0.2, seed=56), 0), (0.09, bone(280, 0.025, 0.2, seed=57), -5), (0.16, bone(250, 0.022, 0.15, seed=58), -10))
    # Exploding 12: a chain pulled until it snaps taut.
    c["explode"] = mix(0.8, (0, rusty(420, 0.15, 0.8, seed=59, contact=0.5), 0), (0, rings(26, 0.07, 800, 2400, 0.7, 0.022, seed=60, contact=0.4), -4), (0, r("drum", 41), -2), (0, burst(0.05, 0.01, 800, 4500, 59), -6))
    ring["explode"] = 0.25
    # Tier 1: the club goes wide into the dirt, the chain dragging after it.
    c["tier1"] = mix(0.6, (0, thump(120, 60, 0.07, 0.5, contact=3), -4), (0, burst(0.25, 0.05, 200, 900, 61), 0), (0.05, rings(16, 0.09, 700, 1500, 0.5, 0.018, seed=62, contact=0.6), -6))
    ring["tier1"] = 0.25
    # Tier 2: the club lands, and something in the way breaks.
    c["tier2"] = room(mix(1.1, (0, r("taiko", 38), -4), (0, knock(150, 0.07, 0.6, seed=63, contact=2.2, click=1200), -2), (0, burst(0.2, 0.035, 220, 2000, 64), -2), (0.012, bone(390, 0.03, 0.2, seed=65), -7), (0.035, bone(310, 0.03, 0.2, seed=66), -10),
                           (0, rusty(260, 0.22, 1.0, seed=67), -1)), -17)
    ring["tier2"] = 0.3
    # Tier 3: an iron maul on an iron door, the chain falling after it.
    c["tier3"] = room(mix(2.0, (0, r("taiko", 36), -4), (0, r("drum", 36), -7), (0, burst(0.3, 0.05, 200, 1800, 68), -1), (0, rusty(118, 0.5, 1.9, seed=69, contact=0.8), 3), (0.02, rusty(171, 0.35, 1.6, seed=70), -4),
                           (0.12, rings(30, 0.16, 650, 1700, 1.2, 0.024, seed=71, contact=0.6), -12)), -15)
    ring["tier3"] = 0.5
    # Critical 1: the maul, and a cracked low bell.
    c["crit"] = room(mix(2.5, (0, r("taiko", 36), -4), (0, r("drum", 36), -7), (0, burst(0.3, 0.05, 200, 1900, 72), -1), (0, rusty(98, 0.5, 2.3, seed=73, contact=0.8), 1), (0.014, church(165, 1.0, 2.5, seed=74, contact=0.9, crack=0.012), 2),
                          (0.15, rings(24, 0.16, 600, 1500, 1.2, 0.024, seed=75, contact=0.6), -16)), -15)
    ring["crit"] = 0.7
    # Critical 2: the chain lashes, then the maul and a lower bell.
    hit = 0.3
    c["crit2"] = room(mix(2.5, (0, rusty(380, 0.08, 0.5, seed=76, contact=0.5), -5), (0, r("drum", 41), -6), (0.0, rings(30, 0.11, 700, 2100, 0.5, 0.02, seed=77, contact=0.4), -7),
                           (hit, r("taiko", 36), -4), (hit, r("drum", 36), -7), (hit, burst(0.3, 0.05, 200, 1900, 78), -1), (hit, rusty(104, 0.45, 2.1, seed=79, contact=0.8), 1), (hit + 0.014, church(139, 1.0, 2.2, seed=80, contact=0.9, crack=0.012), 2)), -15)
    ring["crit2"] = 1.0
    # Damage: the club again, short, with a crunch.
    c["damage"] = mix(0.65, (0, r("taiko", 40), -4), (0, knock(170, 0.05, 0.4, seed=81, contact=2), -2), (0, burst(0.16, 0.03, 250, 2200, 82), -1), (0.018, bone(340, 0.025, 0.2, seed=83), -9))
    ring["damage"] = 0.18
    return c, ring
