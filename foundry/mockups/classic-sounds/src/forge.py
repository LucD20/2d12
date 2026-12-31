"""Forge: hammers, an anvil, sheet iron, chain and a gate. Recorded iron, large; no edge meets an edge here."""
from takes import blow, hum, push, take
from tools import mix, room, struck

BANKS = {}


def heroes(work):
    c, ring = {}, {}
    # Mallet, hammer on a block, sheet iron, cold iron, hot iron, the anvil's horn.
    c["step1"] = mix(0.2, (0, take("mallet", -2, 0.2, lo=170, hi=1500, fall=0.08), 0))
    c["step2"] = mix(0.2, (0, take("sheet-c", -4, 0.2, lo=250, hi=3000, fall=0.05), 0), (0, take("mallet-low", 3, 0.12, lo=200), -5))
    c["step3"] = mix(0.2, (0, take("sheet-b", -2, 0.2, lo=300, hi=5500, fall=0.055), 0))
    c["step4"] = mix(0.2, (0, take("hammer-d", -2, 0.2, lo=350, fall=0.05), -3), (0, take("anvil-c", -1, 0.2, lo=300, fall=0.07), 0))
    c["step5"] = mix(0.2, (0, take("hammer-a", 0, 0.2, lo=400, fall=0.05), 0), (0, take("anvil-f", 1, 0.2, fall=0.05), -4))
    c["step6"] = mix(0.2, (0, take("anvil-b", 4, 0.2, lo=700, fall=0.06), 0), (0, take("hammer-c", 2, 0.15, lo=700), -3))
    # Bane: the hammer's head comes off and lands on the floor.
    c["bane"] = mix(0.33, (0, take("block-a", 0, 0.25, lo=230, hi=2600, fall=0.08), 0), (0, take("hammer-b", -8, 0.2, lo=250, hi=2500), -6), (0.12, take("board-low", 0, 0.2, lo=200, hi=1800), -4), (0.215, take("board-low", 3, 0.11, lo=250, hi=1600), -12))
    # Exploding 12: the hammer comes down on the anvil and a chain jumps.
    c["explode"] = mix(0.78, (0, push(take("anvil-a", -1, 0.55), 5), 0), (0, take("block-e", 0, 0.4, lo=150), -1), (0, blow(1.1), -4), (0.004, take("bing", -3, 0.75, lo=600), -5), (0.03, take("links-a", -4, 0.7, lo=500), -8))
    ring["explode"] = 0.22
    # Tier 1: a glancing hammer; the sheet shivers.
    c["tier1"] = mix(0.58, (0, take("hammer-b", 0, 0.25, lo=300), -2), (0, take("sheet-d", 1, 0.55, lo=300), 0), (0.05, take("sheet-a", 3, 0.4, lo=400), -9))
    ring["tier1"] = 0.18
    # Tier 2: a full blow on the anvil, and the bolt of the gate goes home.
    c["tier2"] = room(mix(1.15, (0, push(take("block-c", 0, 0.9, lo=140), 6), 0), (0, blow(), 0), (0, push(take("anvil-a", -5, 0.7, lo=250), 5), -1), (0, take("bing", -7, 0.95, lo=400, fall=-0.35), 1), (0, take("iron-hit", 0, 0.5, lo=180), -4), (0.13, take("bolt", -1, 0.36, lo=250), -5)), -19)
    ring["tier2"] = 0.35
    # Tier 3: the great door shuts; its iron shakes and hums.
    c["tier3"] = room(mix(2.0, (0, push(take("gate", 0, 0.55, lo=130), 8), 0), (0, push(take("gate-shut", -2, 0.9, lo=180), 5), -1), (0, take("beam-a", 0, 0.7, lo=150), -4), (0, take("bong", 0, 1.95, lo=200), -8), (0, hum(118, 0.65, 1.95, 3), 3), (0, blow(0.9), 0), (0.1, take("gate-rattle", 0, 1.0, lo=250), -8), (0.16, take("links-b", -4, 0.7, lo=500), -12)), -17)
    ring["tier3"] = 0.55
    # Critical 1: the anvil rings out, and the gate slams under it.
    hit = 0.24
    anvil = lambda f, tau, seed: struck(f, (1.0, 1.52, 2.38, 3.55), tau, 2.4, slope=0.7, tilt=0.4, contact=0.25, split=0.002, seed=seed)
    c["crit"] = room(mix(2.45, (0, push(take("anvil-a", -2, 0.55), 6), -2), (0, take("hammer-a", -2, 0.4, lo=300), -4), (0, take("bing", -4.5, 0.85, lo=500), -5), (0, anvil(1650, 0.85, 5), -7),
                          (hit, push(take("gate", -3, 0.65, lo=120), 9), 0), (hit, push(take("block-b", 0, 0.6, lo=150), 6), -2), (hit, take("gate-shut", -4, 1.0, lo=180), -3), (hit, take("bong", -3, 2.2, lo=180), -7), (hit, hum(104, 0.6, 2.2, 4), 1), (hit, blow(0.85), 1), (hit + 0.12, take("links-b", -5, 0.75, lo=500), -12)), -17)
    ring["crit"] = 0.85
    # Critical 2: two strokes of the hammer, a third with the gate, and the chain runs out.
    hit = 0.4
    c["crit2"] = room(mix(2.5, (0, take("anvil-b", -1, 0.4), 0), (0, take("hammer-d", 0, 0.27, lo=300), -5), (0.2, take("anvil-b", 1, 0.4), 0), (0.2, take("hammer-c", -2, 0.25, lo=300), -6), (0.0, take("links-a", -6, 0.5, lo=500), -13),
                           (hit, push(take("gate", -4, 0.7, lo=120), 9), 0), (hit, push(take("anvil-d", -4, 0.6, lo=250), 6), -2), (hit, take("beam-c", 0, 0.5, lo=150), -3), (hit, anvil(1470, 0.8, 6), -5), (hit, take("bong", -5, 2.1, lo=180), -8), (hit, hum(97, 0.6, 2.05, 5), 1), (hit, blow(0.8), 1), (hit + 0.1, take("links-c", -7, 0.75, lo=400), -8), (hit + 0.42, take("links-b", -7, 0.8, lo=400), -13)), -17)
    ring["crit2"] = 1.0
    # Damage: a sledge goes through a plank.
    c["damage"] = mix(0.68, (0, push(take("beam-b", 1, 0.5, lo=170), 6), 0), (0, blow(1.0), -1), (0, push(take("block-d", 0, 0.5, lo=180), 5), -2), (0, take("hammer-d", -3, 0.3, lo=300), -3), (0.05, take("break-long", -1, 0.5, lo=300, fall=0.15), -8))
    ring["damage"] = 0.2
    return c, ring


def enemies(work):
    c, ring = {}, {}
    # A ram, a barred door, plate, a grate, chain, a spike driven in.
    c["step1"] = mix(0.2, (0, take("mallet-low", -2, 0.2, lo=170, hi=1100, fall=0.05), 0), (0, take("board-low", -7, 0.15, lo=200, hi=1000), -7))
    c["step2"] = mix(0.2, (0, take("iron-thud", 0, 0.2, lo=230, hi=2200, fall=0.05), 0), (0, take("gate", -5, 0.15, lo=250, hi=2200), -6))
    c["step3"] = mix(0.2, (0, take("iron-a", -6, 0.2, lo=260, hi=3400, fall=0.045), 0), (0, take("block-b", -5, 0.08, lo=230, hi=1800, fall=0.015), -9))
    c["step4"] = mix(0.2, (0, take("sheet-a", -7, 0.2, lo=280, hi=5000, fall=0.06), 0))
    c["step5"] = mix(0.2, (0, take("links-c", -14, 0.2, lo=300, hi=7000, fall=0.05), 0), (0, take("iron-c", -9, 0.2, lo=300, fall=0.04), -2))
    c["step6"] = mix(0.2, (0, take("anvil-f", -5, 0.2, lo=500, fall=0.05), 0), (0, take("hammer-c", -2, 0.18, lo=500, fall=0.05), -2))
    # Bane: the bar holds, and the ram falls out of their hands.
    c["bane"] = mix(0.34, (0, take("block-d", -6, 0.32, lo=230, hi=2400, fall=0.09), 0), (0, take("iron-thud", -4, 0.2, lo=230, hi=1800), -4), (0.14, take("beam-c", -7, 0.18, lo=230, hi=1600, fall=0.05), -5), (0, blow(0.9), -6))
    # Exploding 12: the winch lets go and the chain runs.
    c["explode"] = mix(0.8, (0, push(take("iron-b", -7, 0.5, lo=200), 5), 0), (0, take("ratchet", -6, 0.7, lo=250), -1), (0.04, take("links-a", -12, 0.75, lo=300), -2), (0, take("block-e", -6, 0.5, lo=150), -1), (0, blow(0.9), -2), (0.2, take("links-b", -11, 0.6, lo=300), -6))
    ring["explode"] = 0.28
    # Tier 1: the gate drags over the stones and stays shut.
    c["tier1"] = mix(0.6, (0, take("iron-hit", -6, 0.4, lo=150), 1), (0, blow(0.8), -3), (0.01, take("scrape-groan", -7, 0.55, lo=220, hi=4500, fall=0.2), 0), (0.03, take("links-c", -13, 0.5, lo=300), -9))
    ring["tier1"] = 0.22
    # Tier 2: the portcullis drops one notch.
    c["tier2"] = room(mix(1.15, (0, push(take("block-c", -8, 1.1, lo=140), 8), 0), (0, push(take("gate-shut", -7, 1.1, lo=170), 6), -1), (0, take("sheet-e", -6, 0.8, lo=200), -5), (0.1, take("links-a", -13, 1.0, lo=300, fall=0.35), -6), (0, take("bong", -8, 1.1, lo=150, fall=0.5), -9), (0, hum(92, 0.45, 1.1, 6), 2), (0, blow(0.8), 1)), -17)
    ring["tier2"] = 0.38
    # Tier 3: the portcullis falls all the way.
    c["tier3"] = room(mix(2.0, (0, push(take("gate", -7, 0.85, lo=110), 9), 0), (0, push(take("block-b", -7, 0.9, lo=140), 6), -1), (0, take("gate-rattle", -6, 1.4, lo=200), -2), (0, take("bong", -8, 1.95, lo=130), -9), (0, hum(74, 0.6, 1.95, 7), 2), (0, blow(0.7), 2), (0.15, take("links-b", -13, 1.1, lo=300), -5), (0.4, take("links-a", -14, 1.3, lo=300), -10)), -15)
    ring["tier3"] = 0.65
    # Critical 1: chain drags, the great gate falls, the hall hums.
    hit = 0.3
    c["crit"] = room(mix(2.5, (0, take("iron-b", -9, 0.4, lo=200), 1), (0, take("links-c", -14, 0.45, lo=300), 0), (0.1, take("ratchet", -8, 0.3, lo=250), -3), (hit, push(take("gate", -9, 0.95, lo=100), 10), 0), (hit, push(take("beam-a", -7, 1.0, lo=140), 6), -1), (hit, take("gate-shut", -10, 1.4, lo=170), -2),
                          (hit, take("bong", -11, 2.2, lo=120), -9), (hit, hum(66, 0.65, 2.2, 8), 2), (hit, blow(0.62), 3), (hit + 0.2, take("links-b", -14, 1.2, lo=300), -8)), -15)
    ring["crit"] = 0.95
    # Critical 2: the winch slips twice, then everything falls.
    hit = 0.46
    c["crit2"] = room(mix(2.5, (0, take("iron-c", -11, 0.4, lo=200), 0), (0, take("ratchet", -9, 0.25, lo=250), -6), (0.23, take("iron-c", -13, 0.4, lo=200), 0), (0.23, take("links-c", -15, 0.4, lo=300), -7), (hit, push(take("gate", -10, 1.0, lo=100), 10), 0), (hit, push(take("block-c", -10, 1.6, lo=130), 7), -1),
                           (hit, take("gate-rattle", -9, 1.7, lo=200), -2), (hit, take("bong", -13, 2.05, lo=110), -9), (hit, hum(61, 0.65, 2.05, 9), 2), (hit, blow(0.58), 3), (hit + 0.2, take("links-a", -15, 1.4, lo=300), -8)), -15)
    ring["crit2"] = 1.05
    # Damage: the ram goes through the door.
    c["damage"] = mix(0.68, (0, push(take("beam-b", -5, 0.6, lo=150, fall=0.2), 7), 0), (0, blow(0.85), 0), (0, push(take("iron-thud", -3, 0.4, lo=200), 5), -2), (0, take("sheet-e", -4, 0.6, lo=250, fall=0.15), -4), (0.03, take("break-long", -7, 0.6, lo=300, fall=0.12), -6))
    ring["damage"] = 0.2
    return c, ring
