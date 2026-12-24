#!/usr/bin/env python3
"""The referee: exact odds and damage of one hit, coded from the rulebook alone.

It checks another implementation, so it must stay independent of it. Its only
source is book/rules-src/*.md. Don't copy code or numbers into it from elsewhere.

    python3 referee.py < cases.json > results.json
    python3 referee.py --self-test

A case it can't read stops the run (exit code 2) with a message naming the case.
Where the book is silent, the comment starts with "CHOICE".
"""
import json
import re
import sys
from fractions import Fraction
from functools import lru_cache
from math import fsum

KEEP = 1e-15          # smaller entries are left out of a printed pmf
D12_EXPLOSIONS = 14   # the most 12s in a row followed on one d12 (12^-14 is 8e-16)
TAIL = 1e-17          # a damage die is followed until what is left is below this
SPECK = 1e-18         # totals rarer than this are dropped while dice are added up

# 01-roll.md, Damage Subtypes: "They are shortened to two letters".
SUBTYPES = {"Ac", "Bl", "Co", "El", "Fi", "Fo", "Ho", "Pi", "Ps", "Sl", "Th", "Un"}
TIERS = ("t1", "t2", "t3", "crit")


class BadCase(Exception):
    pass


# ---------------------------------------------------------------- reading input

def fields(obj, allowed, where):
    if not isinstance(obj, dict):
        raise BadCase(f"{where} must be an object, got {obj!r}")
    for key in obj:
        if key not in allowed:
            raise BadCase(f"unknown key {key!r} in {where}")
    return obj


def whole(obj, key, where, least=None, required=False):
    if key not in obj:
        if required:
            raise BadCase(f"{where} needs {key!r}")
        return 0
    value = obj[key]
    if type(value) is not int:
        raise BadCase(f"{key!r} in {where} must be a whole number, got {value!r}")
    if least is not None and value < least:
        raise BadCase(f"{key!r} in {where} must be {least} or more, got {value}")
    return value


def flag(obj, key, where):
    value = obj.get(key, False)
    if type(value) is not bool:
        raise BadCase(f"{key!r} in {where} must be true or false, got {value!r}")
    return value


def subtype(value, where):
    if not isinstance(value, str) or value not in SUBTYPES:
        raise BadCase(f"unknown or missing subtype {value!r} in {where}")
    return value


# ------------------------------------------------------------------------ dice

def exploding_die(sides, depth=None):
    """{total: chance} of one exploding die.

    01-roll.md, Exploding Dice: "When a d12 shows a 12, it explodes: count that
    die as 11, then roll it again and add the result. If the new roll is a 12, it
    explodes again." And: "A damage die written with ! (1d6!) explodes: when it
    shows its highest face, count that face as one less, then roll it again and
    add the result; it can explode again."
    """
    out = {}
    before, chance = 0, 1.0
    level = 0
    while (level <= depth) if depth is not None else (chance > TAIL):
        for face in range(1, sides):
            out[before + face] = chance / sides
        before += sides - 1
        chance /= sides
        level += 1
    return out


def convolve(a, b):
    out = {}
    for x, p in a.items():
        for y, q in b.items():
            out[x + y] = out.get(x + y, 0.0) + p * q
    return {v: p for v, p in out.items() if p > SPECK}


def mean_of(dist):
    return fsum(v * p for v, p in dist.items())


def printed(dist):
    return {str(v): dist[v] for v in sorted(dist) if dist[v] >= KEEP}


TERM = re.compile(r"\s*([+\-\u2212])?\s*(?:(\d+)d(\d+)(!)?|(\d+))\s*", re.ASCII)


@lru_cache(maxsize=None)
def read_dice(expr):
    """Tuple of (total, chance) for a sum such as "2 + 1d10!"."""
    dist = {0: 1.0}
    at = 0
    while at < len(expr) or at == 0:
        m = TERM.match(expr, at)
        if not m or (at > 0 and not m.group(1)):
            raise BadCase(f"unreadable dice expression {expr!r}")
        sign = -1 if m.group(1) in ("-", "\u2212") else 1
        if m.group(5) is not None:
            dist = convolve(dist, {sign * int(m.group(5)): 1.0})
        else:
            count, sides, bang = int(m.group(2)), int(m.group(3)), m.group(4)
            if count < 1 or sides < (2 if bang else 1):
                raise BadCase(f"impossible die in {expr!r}")
            # 01-roll.md, Exploding Dice: "A die with no ! never explodes."
            die = (exploding_die(sides) if bang
                   else {f: 1.0 / sides for f in range(1, sides + 1)})
            die = {sign * v: p for v, p in die.items()}
            for _ in range(count):
                dist = convolve(dist, die)
        at = m.end()
    return tuple(dist.items())


def dice(expr, where):
    if not isinstance(expr, str):
        raise BadCase(f"dice in {where} must be a text, got {expr!r}")
    return dict(read_dice(expr))


# -------------------------------------------------------------------- the roll

PLAIN, DOUBLES, TRIPLE = 0, 1, 2


@lru_cache(maxsize=None)
def roll_table(mode):
    """[(total of the kept dice, [chance plain, with Doubles, with a triple])]

    A die's total tells its first face: 1 to 11 are themselves, and 12 or more
    can only come from a 12 (11 plus at least 1). So min(total, 12) is the face.
    """
    die = sorted(exploding_die(12, D12_EXPLOSIONS).items())
    table = {}

    def add(total, kind, chance):
        table.setdefault(total, [0.0, 0.0, 0.0])[kind] += chance

    if mode == "normal":
        # 01-roll.md: "Roll 2d12 and add the relevant Modifier."
        # Doubles: "If both d12s show the same number (before explosions)".
        for x, p in die:
            for y, q in die:
                add(x + y, DOUBLES if min(x, 12) == min(y, 12) else PLAIN, p * q)
        return sorted(table.items())

    # Three dice in order x <= y <= z, each set counted as often as it can fall.
    for i, (x, p) in enumerate(die):
        fx = min(x, 12)
        for j in range(i, len(die)):
            y, q = die[j]
            fy = min(y, 12)
            pq = p * q
            for k in range(j, len(die)):
                z, r = die[k]
                ways = 1 if i == k else 3 if (i == j or j == k) else 6
                if mode == "favored":
                    # 01-roll.md, Favored and Doomed Rolls: "you roll 3d12 and
                    # keep the two highest. If any two of the three dice show the
                    # same number (before explosions), you have Doubles, even
                    # when one of them is not kept."
                    fz = min(z, 12)
                    kind = (TRIPLE if fx == fz else
                            DOUBLES if fx == fy or fy == fz else PLAIN)
                    add(y + z, kind, ways * pq * r)
                else:
                    # Same place: "When a roll is Doomed, you roll 3d12 and keep
                    # the two lowest. A Doomed roll can't produce Doubles, nor a
                    # Critical from three matching dice."
                    add(x + y, PLAIN, ways * pq * r)
    return sorted(table.items())


def outcome(margin, kind):
    """The Tier (or "crit") of a total that beats the DC by `margin`."""
    # 01-roll.md, Outcome Tiers: "Below the DC", "From the DC to DC + 6",
    # "DC + 7 or more".
    tier = 1 if margin < 0 else 2 if margin <= 6 else 3
    # 01-roll.md, Critical: "when you roll Doubles on a result that is already
    # Tier 3, when your total is 20 or more above the DC (33 or more against
    # DC 13), or when a Favored roll shows the same number on all three dice."
    # Favored: "the result is a Critical, whatever the total."
    if margin >= 20 or kind == TRIPLE or (kind == DOUBLES and tier == 3):
        return "crit"
    # 01-roll.md, Doubles: "the result moves up one tier".
    if kind == DOUBLES:
        tier += 1
    return f"t{tier}"


@lru_cache(maxsize=None)
def chances(mode, need):
    """Chances of t1, t2, t3 without a Critical, and a Critical, when the kept
    dice must reach `need` to equal the DC."""
    parts = {t: [] for t in TIERS}
    for total, by_kind in roll_table(mode):
        for kind, chance in enumerate(by_kind):
            if chance:
                parts[outcome(total - need, kind)].append(chance)
    return tuple(fsum(parts[t]) for t in TIERS)


def net_boons(boons, banes):
    # 01-roll.md, Boons and Banes: "Boons and Banes cancel each other", then "at
    # most 4 Boons or 4 Banes count: 8 Boons and 3 Banes leave 5 Boons, so you
    # add 4."
    return max(-4, min(4, boons - banes))


def dice_mode(favored, doomed):
    # 01-roll.md, Favored and Doomed Rolls: "A roll that is both Favored and
    # Doomed, whatever the number of each, is a normal roll of 2d12".
    if favored == doomed:
        return "normal"
    return "favored" if favored else "doomed"


SIDE = {"boons", "banes", "favored", "doomed"}


def read_side(obj, where):
    return (whole(obj, "boons", where, 0), whole(obj, "banes", where, 0),
            flag(obj, "favored", where), flag(obj, "doomed", where))


def odds_chances(case):
    fields(case, {"kind", "mod", "dc"} | SIDE, "the odds case")
    mod = whole(case, "mod", "the odds case")
    dc = whole(case, "dc", "the odds case", required=True)
    boons, banes, favored, doomed = read_side(case, "the odds case")
    # 01-roll.md: "Each Boon adds 1 to your total, and each Bane subtracts 1."
    return chances(dice_mode(favored, doomed), dc - mod - net_boons(boons, banes))


def save_chances(case):
    fields(case, {"kind", "mod", "save", "own", "against", "target"}, "the save case")
    mod = whole(case, "mod", "the save case")
    save = whole(case, "save", "the save case")
    own, against, target = (
        read_side(fields(case.get(k, {}), SIDE, f"{k!r}"), f"{k!r}")
        for k in ("own", "against", "target"))

    # 01-roll.md, Save Actions, Your side: "Your own Boons and your own Favored
    # don't apply, except to cancel Banes and Doomed. After cancelling your Boons
    # and Banes as for a roll, each Bane you have left gives every target 1 Boon
    # on its Save (no name; at most 4, as always), and if your roll would be
    # Doomed, their Saves are Favored."
    # CHOICE: your own Boons cancel only your own Banes, not the effects on rolls
    # against the target, which have their own line below. The cap of 4 is
    # applied here and again on the whole Save.
    boons = max(0, -net_boons(own[0], own[1]))
    favored = dice_mode(own[2], own[3]) == "doomed"
    banes, doomed = 0, False

    # Same place, The target's side: "Effects on rolls against the target apply
    # turned around: each Boon is 1 Bane on its Save and each Bane 1 Boon; Favored
    # against it is Doomed on its Save, and Doomed is Favored."
    banes += against[0]
    boons += against[1]
    doomed = doomed or against[2]
    favored = favored or against[3]

    # Same place: "Effects on the target's Saves apply as usual."
    boons += target[0]
    banes += target[1]
    favored = favored or target[2]
    doomed = doomed or target[3]

    # Same place: "The DC comes from the Action's other traits: 11 + your Arms
    # Modifier" (or Power, Signature, or the Attribute).
    # 01-roll.md, Saves: "Boons, Banes, Doubles, Favored and Doomed work on Saves
    # like on any roll. A Save can be a Critical for the creature that rolls it".
    need = 11 + mod - save - net_boons(boons, banes)
    return chances(dice_mode(favored, doomed), need)


def show_chances(c):
    # 01-roll.md, Critical: "On a Critical you get the Tier 3 result".
    return {"t1": c[0], "t2": c[1], "t3": c[2] + c[3], "crit": c[3]}


# ------------------------------------------------------------ the damage of a hit

def read_damages(rows, where):
    """[(subtype, {total: chance})], one for each instance of damage."""
    if not isinstance(rows, list):
        raise BadCase(f"{where} must be a list")
    out = []
    for row in rows:
        fields(row, {"pool", "sub", "dice"}, f"a damage of {where}")
        # 01-roll.md, Damage Types: "All damage a creature takes is either Vigor
        # damage or Resolve damage". The pool never changes the amount: 04-health.md,
        # Guard: "your Guard takes it first (Vigor or Resolve damage alike)".
        if row.get("pool") not in ("V", "R"):
            raise BadCase(f"unknown or missing pool {row.get('pool')!r} in {where}")
        sub = subtype(row.get("sub"), where)
        if "dice" not in row:
            raise BadCase(f"a damage of {where} needs 'dice'")
        # CHOICE: an instance whose dice come out negative ("1d4 - 2") deals 0.
        # The book writes no such damage.
        dist = {}
        for v, p in dice(row["dice"], where).items():
            dist[max(0, v)] = dist.get(max(0, v), 0.0) + p
        out.append((sub, dist))
    return out


def read_target(obj):
    where = "the target"
    fields(obj, {"guard", "ignoreGuard", "resist", "weak", "immune", "half", "less"}, where)
    for key in ("resist", "weak"):
        table = obj.get(key, {})
        if not isinstance(table, dict):
            raise BadCase(f"{key!r} must be an object, got {table!r}")
        for sub in table:
            subtype(sub, repr(key))
            whole(table, sub, repr(key), 0)
    immune = obj.get("immune", [])
    if not isinstance(immune, list):
        raise BadCase(f"'immune' must be a list, got {immune!r}")
    return {
        "resist": obj.get("resist", {}), "weak": obj.get("weak", {}),
        "immune": {subtype(s, "'immune'") for s in immune},
        "half": flag(obj, "half", where), "less": whole(obj, "less", where, 0),
        "guard": whole(obj, "guard", where, 0),
        "ignoreGuard": whole(obj, "ignoreGuard", where, 0),
    }


def subtype_damage(amount, sub, target):
    """What is left of one subtype's whole amount before reductions and Guard."""
    # 01-roll.md, Resistance, Weakness and Immunity: "Each applies once to each
    # subtype that an Action or effect deals you."
    # CHOICE: a subtype that comes to 0 isn't dealt, so Weakness adds nothing.
    if amount == 0:
        return 0
    # Same place: "Immunity means you take none of that subtype's damage."
    # 09-glossary.md, Immunity: "damage of that subtype is 0 for you."
    if sub in target["immune"]:
        return 0
    # Same place: "Resistance N lowers that total by N (minimum 0)" and "Weakness
    # N adds N".
    # CHOICE: with both on one subtype, Resistance goes first, as written, with
    # its minimum of 0; then Weakness adds its N.
    amount = max(0, amount - target["resist"].get(sub, 0))
    amount += target["weak"].get(sub, 0)
    # 01-roll.md, Rounding: "A creature that takes half of some damage takes the
    # rounded-up half of each subtype" and "a subtype that hits both Vigor and
    # Resolve is halved once, as one amount".
    if target["half"]:
        amount = (amount + 1) // 2
    return amount


def reaches_health(damages, target):
    """{damage that reaches Health: chance} for the damages of one Tier."""
    # 01-roll.md, Resistance...: "Add up all its damage of that subtype, Vigor and
    # Resolve together."
    by_sub = {}
    for sub, dist in damages:
        by_sub[sub] = convolve(by_sub[sub], dist) if sub in by_sub else dist
    total = {0: 1.0}
    for sub, dist in by_sub.items():
        left = {}
        for v, p in dist.items():
            w = subtype_damage(v, sub, target)
            left[w] = left.get(w, 0.0) + p
        total = convolve(total, left)
    # 04-health.md, Guard: "Resistance and Weakness first; then halving ...; then
    # damage reductions; Guard takes what is left. Reductions from different
    # effects add up, and each applies once to an Action's damage".
    # 04-health.md, Ignoring Guard: "counts your Guard as that much lower for that
    # damage, to a minimum of 0."
    guard = max(0, target["guard"] - target["ignoreGuard"])
    out = {}
    for v, p in total.items():
        w = max(0, max(0, v - target["less"]) - guard)
        out[w] = out.get(w, 0.0) + p
    return out


def do_hit(case):
    fields(case, {"kind", "roll", "tiers", "target"}, "the hit case")
    roll = case.get("roll")
    if not isinstance(roll, dict) or roll.get("kind") not in ("odds", "save"):
        raise BadCase("'roll' must be an odds or a save case with its 'kind'")
    is_save = roll["kind"] == "save"
    chance = dict(zip(TIERS, save_chances(roll) if is_save else odds_chances(roll)))
    tiers = fields(case.get("tiers", {}), set(TIERS), "'tiers'")
    damages = {t: read_damages(tiers.get(t, []), f"tier {t!r}") for t in TIERS}
    target = read_target(case.get("target", {}))

    # 01-roll.md, Critical: "On a Critical you get the Tier 3 result, and: An
    # Action with a Critical row ... gets that row"; "Any other Action: a Critical
    # is simply a Tier 3."
    # CHOICE: "A Critical is always optional"; here the row is always applied.
    # 01-roll.md, Save Actions: "A [Save] Action has no Critical for you". The
    # target's own Critical is only a Tier 3 for it, so the row is not used.
    damages["crit"] = damages["t3"] + ([] if is_save else damages["crit"])

    raw, health, by_tier = {}, {}, {}
    for t in TIERS:
        raw[t] = fsum(mean_of(dist) for _, dist in damages[t])
        health[t] = reaches_health(damages[t], target)
        by_tier[t] = {"raw": raw[t], "mean": mean_of(health[t])}

    pmf = {}
    # 14-bestiary.md, Ticks: "An Action that damages a Minion removes ticks equal
    # to its Tier against that Minion"; "A [Save] Action removes ticks by the
    # Minion's own Save, turned over: its Tier 1 removes 3, its Tier 2 removes 2,
    # its Tier 3 removes 1, each only if that Tier deals it damage."
    removes = {"t1": 3, "t2": 2, "t3": 1, "crit": 1} if is_save else \
              {"t1": 1, "t2": 2, "t3": 3, "crit": 3}
    ticks = [0.0] * 4
    for t in TIERS:
        for v, p in health[t].items():
            pmf[v] = pmf.get(v, 0.0) + chance[t] * p
            # Same place: "A Tier that deals it no damage removes none: a Tier 1
            # that deals nothing, or damage that its Resistance, Immunity, Guard,
            # or damage reductions take to 0."
            ticks[removes[t] if v > 0 else 0] += chance[t] * p
    return {
        "raw": fsum(chance[t] * raw[t] for t in TIERS),
        "mean": mean_of(pmf), "pZero": pmf.get(0, 0.0), "ticks": ticks,
        "byTier": by_tier, "pmf": printed(pmf),
    }


def do_dice(case):
    fields(case, {"kind", "expr"}, "the dice case")
    dist = dice(case.get("expr"), "the dice case")
    return {"mean": mean_of(dist), "pmf": printed(dist)}


KINDS = {
    "odds": lambda c: show_chances(odds_chances(c)),
    "save": lambda c: show_chances(save_chances(c)),
    "dice": do_dice,
    "hit": do_hit,
}


def judge(case):
    if not isinstance(case, dict):
        raise BadCase(f"a case must be an object, got {case!r}")
    kind = case.get("kind")
    if not isinstance(kind, str) or kind not in KINDS:
        raise BadCase(f"unknown kind {kind!r}")
    return KINDS[kind](case)


# ------------------------------------------------------------------- self-test

def slow_chances(mode, need):
    """The same chances by another road: every set of dice, face by face, with the
    book's steps done in order. Right while need + 20 is 45 or less, because a die
    followed through four 12s is then a sure Critical."""
    die = []            # (first face, total, chance)
    for twelves in range(5):
        for face in range(1, 12 if twelves < 4 else 2):
            chance = 12.0 ** -(twelves + 1) if twelves < 4 else 12.0 ** -4
            die.append((12 if twelves else face, 11 * twelves + face, chance))
    out = dict.fromkeys(TIERS, 0.0)
    third = die if mode != "normal" else [(0, 0, 1.0)]
    for a in die:
        for b in die:
            for c in third:
                faces = [a[0], b[0], c[0]]
                totals = sorted([a[1], b[1], c[1]])
                same = 3 - len(set(faces))
                if mode == "normal":
                    total = a[1] + b[1]
                elif mode == "favored":
                    total = totals[1] + totals[2]
                else:
                    total, same = totals[0] + totals[1], 0
                tier = 1 + (total >= need) + (total >= need + 7)
                crit = total >= need + 20 or same == 2 or (same == 1 and tier == 3)
                name = "crit" if crit else f"t{tier + (same == 1)}"
                out[name] += a[2] * b[2] * c[2]
    return tuple(out[t] for t in TIERS)


def self_test():
    failed = done = 0

    def check(name, got, want, eps=1e-12):
        nonlocal failed, done
        done += 1
        got, want = (list(x) if isinstance(x, (list, tuple)) else [x]
                     for x in (got, want))
        if len(got) != len(want) or any(abs(g - float(w)) > eps for g, w in zip(got, want)):
            failed += 1
            print(f"FAIL {name}: got {got}, expected {[float(w) for w in want]}")

    def refused(name, case):
        nonlocal failed, done
        done += 1
        try:
            judge(case)
        except BadCase:
            return
        failed += 1
        print(f"FAIL {name}: it was accepted")

    F = Fraction
    odds = lambda **k: list(judge({"kind": "odds", **k}).values())
    save = lambda **k: list(judge({"kind": "save", **k}).values())

    # --- the roll, counted by hand at Modifier 0 against DC 13
    # Below 13: 66 of 144 pairs (no 12 among them), less the 6 Doubles 1-1 to 6-6.
    # 20 or more: 6 pairs without a 12, 12-12, and one 12 with X + b >= 9, which
    # is 2/144 x (11 - 28/12). Doubles that rise to Tier 3: 7-7, 8-8, 9-9.
    # Critical: 10-10, 11-11, 12-12, and one 12 with X + b >= 22: 198/20736.
    check("2d12", odds(dc=13), [F(5, 12), F(85, 216), F(41, 216), F(35, 1152)])
    # Favored, Tier 1: three different faces, the two highest at most 12: 40 sets.
    check("Favored t1", odds(dc=13, favored=True)[0], F(240, 1728))
    # Doomed, Tier 1: the two lowest at most 12: 159 sets with the pair low, 1080 not.
    check("Doomed t1", odds(dc=13, doomed=True)[0], F(1239, 1728))
    # The lowest total is 2, so every roll is 20 or more above DC -18.
    check("sure Critical", odds(dc=-18), [0, 0, 1, 1])
    # A DC out of reach: only Doubles (1/12) leave Tier 1, to Tier 2.
    check("out of reach", odds(dc=900), [F(11, 12), F(1, 12), 0, 0])
    # The same, Favored: a triple is a Critical whatever the total; a pair is 33/144.
    check("out of reach, Favored", odds(dc=900, favored=True),
          [F(110, 144), F(33, 144), F(1, 144), F(1, 144)])
    check("out of reach, Doomed", odds(dc=900, doomed=True), [1, 0, 0, 0])
    check("both is normal", odds(dc=13, favored=True, doomed=True), odds(dc=13))
    # "8 Boons and 3 Banes leave 5 Boons, so you add 4"
    check("8 Boons, 3 Banes", odds(dc=13, boons=8, banes=3), odds(mod=4, dc=13))
    check("3 Boons, 1 Bane", odds(dc=13, boons=3, banes=1), odds(mod=2, dc=13))
    check("9 Banes", odds(dc=13, banes=9), odds(mod=-4, dc=13))
    for mode in ("normal", "favored", "doomed"):
        for need in (2, 7, 11, 13, 18, 25):
            check(f"slow road, {mode} {need}", chances(mode, need), slow_chances(mode, need))
        check(f"{mode} adds to 1", fsum(chances(mode, 13)), 1)

    # --- Saves: DC 11 + 2, so 2d12 against 13 with the target's Attribute
    check("Save", save(mod=2), odds(dc=13))
    check("Save Attribute", save(mod=2, save=3), odds(mod=3, dc=13))
    check("own Boons do nothing", save(mod=2, own={"boons": 3, "favored": True}), odds(dc=13))
    check("own Banes", save(mod=2, own={"boons": 1, "banes": 3}), odds(mod=2, dc=13))
    check("own Doomed", save(mod=2, own={"doomed": True}), odds(dc=13, favored=True))
    check("own both", save(mod=2, own={"doomed": True, "favored": True}), odds(dc=13))
    check("against", save(mod=2, against={"boons": 2, "banes": 1, "favored": True}),
          odds(mod=-1, dc=13, doomed=True))
    check("against Doomed", save(mod=2, against={"doomed": True}), odds(dc=13, favored=True))
    check("target", save(mod=2, target={"banes": 2, "doomed": True}),
          odds(mod=-2, dc=13, doomed=True))
    check("sides meet", save(mod=2, own={"doomed": True, "banes": 1},
                             against={"favored": True, "boons": 3}), odds(mod=-2, dc=13))
    check("own Banes stop at 4", save(mod=2, own={"banes": 6}, target={"banes": 3}),
          odds(mod=1, dc=13))

    # --- dice. An exploding die's average E: d6!: E = (1+2+3+4+5+5+E)/6, so 4.
    roll = lambda e: judge({"kind": "dice", "expr": e})
    for expr, mean in (("1d4!", 3), ("1d6!", 4), ("1d8!", 5), ("1d10!", 6), ("1d12!", 7),
                       ("1d2!", 2), ("1d10", 5.5), ("12 + 2d4!", 18), ("9+2d6!", 17),
                       ("5 - 1d4", 2.5), ("-1 + 1d6", 2.5), ("7", 7)):
        check(f"mean {expr}", roll(expr)["mean"], mean)
    pmf = roll("1d6!")["pmf"]
    # "A d6! that shows a 6 and then a 4 deals 5 + 4 = 9."
    check("1d6! faces", [pmf["5"], pmf["6"], pmf["9"], pmf["11"]],
          [F(1, 6), F(1, 36), F(1, 36), F(1, 216)])
    check("2 + 1d10!", roll("2 + 1d10!")["pmf"]["3"], 0.1)
    check("2d4!", [roll("2d4!")["pmf"][k] for k in ("2", "3", "5")],
          [F(1, 16), F(2, 16), F(2, 16) + F(2, 64)])   # 5: 2+3 and 4(+1)+1
    check("2d6", roll("2d6")["pmf"]["7"], F(1, 6))

    # --- one hit. DC -18 is a sure Critical; "crit" empty makes it a sure Tier 3.
    def hit(damages, roll=None, crit=(), **target):
        rows = lambda ds: [dict(zip(("pool", "sub", "dice"), d.split(" ", 2))) for d in ds]
        return judge({"kind": "hit", "roll": roll or {"kind": "odds", "dc": -18},
                      "tiers": {"t3": rows(damages), "crit": rows(crit)}, "target": target})
    health = lambda *a, **k: hit(*a, **k)["mean"]
    # Peter: 4 Vigor + 5 Resolve Fire against Resistance Fire 5 leaves 4.
    check("Peter", health(["V Fi 4", "R Fi 5"], resist={"Fi": 5}), 4)
    check("Peter's hit rolled", hit(["V Fi 1d8", "R Fi 5"], resist={"Fi": 5})["pmf"]["4"], F(1, 8))
    check("Weakness once", health(["V Fi 4", "R Fi 5"], weak={"Fi": 3}), 12)
    check("Weakness, two subtypes", health(["V Fi 1", "R Ho 1"], weak={"Fi": 2, "Ho": 3}), 7)
    check("Weakness on nothing", health(["V Sl 4"], weak={"Fi": 3}), 4)
    check("Immunity", health(["V Co 9", "V Sl 2"], immune=["Co"], weak={"Co": 5}), 2)
    # "7 Slash and 3 Fire become 4 Slash and 2 Fire"; "3 Slash to each becomes 2
    # Vigor and 1 Resolve"; "halved, 1 damage is still 1".
    check("half", health(["V Sl 7", "V Fi 3"], half=True), 6)
    check("half, both pools", health(["V Sl 3", "R Sl 3"], half=True), 3)
    check("half of 1", health(["V Sl 1"], half=True), 1)
    # (9 - 2) halved up 4, less 1 is 3, Guard 2 leaves 1.
    check("the order", health(["V Sl 9"], resist={"Sl": 2}, half=True, less=1, guard=2), 1)
    check("reduction once", health(["V Sl 3", "R Ho 3"], less=2), 4)
    # Zack: Guard 6 and 8 damage, 2. Dave: Guard 5, 9 damage that ignores 3, 7.
    check("Zack", health(["V Sl 8"], guard=6), 2)
    check("Dave", health(["V Sl 9"], guard=5, ignoreGuard=3), 7)
    check("ignores more than there is", health(["V Sl 9"], guard=2, ignoreGuard=5), 9)
    check("Critical row", hit(["V Sl 2"], crit=["V Sl 1d10!"])["raw"], 8)
    # The row joins Tier 3: Resistance 3 takes 3 off the 2 + 4, not off each.
    check("Critical, Resistance once", health(["V Sl 2"], crit=["V Sl 4"], resist={"Sl": 3}), 3)

    # A whole Action at DC 13, by the odds above: 0 / 2 / 4, Critical +5.
    tiers = {t: [{"pool": "V", "sub": "Sl", "dice": d}]
             for t, d in (("t1", "0"), ("t2", "2"), ("t3", "4"), ("crit", "5"))}
    t2, crit = F(85, 216), F(35, 1152)
    t3 = F(41, 216) - crit
    r = judge({"kind": "hit", "roll": {"kind": "odds", "dc": 13}, "tiers": tiers})
    check("Action raw", r["raw"], 2 * t2 + 4 * t3 + 9 * crit)
    check("Action ticks", r["ticks"], [F(5, 12), 0, t2, t3 + crit])
    r = judge({"kind": "hit", "roll": {"kind": "odds", "dc": 13}, "tiers": tiers,
               "target": {"guard": 2}})
    check("Action, Guard 2", [r["mean"], r["pZero"]], [2 * t3 + 7 * crit, F(5, 12) + t2])
    check("Guard and ticks", r["ticks"], [F(5, 12) + t2, 0, 0, t3 + crit])
    # The same rows as a Save 6 / 3 / 1: ticks turned over, no Critical row.
    for t, d in (("t1", "6"), ("t2", "3"), ("t3", "1")):
        tiers[t][0]["dice"] = d
    r = judge({"kind": "hit", "roll": {"kind": "save", "mod": 2}, "tiers": tiers})
    check("Save raw", r["raw"], 6 * F(5, 12) + 3 * t2 + F(41, 216))
    check("Save ticks", r["ticks"], [0, F(41, 216), t2, F(5, 12)])
    check("Save byTier crit", r["byTier"]["crit"]["mean"], 1)

    # --- what must be refused
    refused("kind", {"kind": "odd", "dc": 13})
    refused("key", {"kind": "odds", "dc": 13, "boon": 1})
    refused("no dc", {"kind": "odds", "mod": 2})
    refused("key in a side", {"kind": "save", "own": {"boon": 1}})
    refused("key in the target", {"kind": "hit", "roll": {"kind": "odds", "dc": 13},
                                  "target": {"Guard": 1}})
    for expr in ("", " ", "d6", "2d", "1d6!!", "1d6 1d6", "1d6 +", "2.5", "1d1!", "0d6",
                 "1d6 + x", "[W]", "2 * 1d6", 4, None):
        refused(f"dice {expr!r}", {"kind": "dice", "expr": expr})

    print(f"self-test: {done - failed} of {done} passed")
    return 1 if failed else 0


def main():
    if sys.argv[1:] == ["--self-test"]:
        return self_test()
    if sys.argv[1:]:
        print(f"referee: unknown argument {sys.argv[1:]}", file=sys.stderr)
        return 2
    try:
        cases = json.load(sys.stdin)
    except ValueError as err:
        print(f"referee: stdin isn't JSON: {err}", file=sys.stderr)
        return 2
    if not isinstance(cases, list):
        print("referee: stdin must hold a JSON list of cases", file=sys.stderr)
        return 2
    results = []
    for number, case in enumerate(cases):
        try:
            results.append(judge(case))
        except BadCase as err:
            print(f"referee: case {number} (counted from 0): {err}\n  {json.dumps(case)[:400]}",
                  file=sys.stderr)
            return 2
    json.dump(results, sys.stdout)
    print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
