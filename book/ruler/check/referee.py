#!/usr/bin/env python3
"""The referee: exact odds and damage of a hit, a turn and what lasts
several turns, coded from the rulebook alone.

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


def hit_dists(case):
    """The answer to a hit case, with every total still in its pmf."""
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
    # Same place: "When something halves or splits that damage, the Minion loses
    # half of those ticks (rounded up"
    if target["half"]:
        removes = {t: (n + 1) // 2 for t, n in removes.items()}
    ticks = [0.0] * 4
    for t in TIERS:
        for v, p in health[t].items():
            pmf[v] = pmf.get(v, 0.0) + chance[t] * p
            # Same place: "A Tier that deals the Minion no damage removes none: a Tier 1
            # that deals nothing, or damage that their Resistance, Immunity, Guard,
            # or damage reductions take to 0."
            ticks[removes[t] if v > 0 else 0] += chance[t] * p
    return {
        "raw": fsum(chance[t] * raw[t] for t in TIERS),
        "mean": mean_of(pmf), "pZero": pmf.get(0, 0.0), "ticks": ticks,
        "byTier": by_tier, "pmf": pmf,
    }


def do_hit(case):
    result = hit_dists(case)
    return {**result, "pmf": printed(result["pmf"])}


def do_dice(case):
    fields(case, {"kind", "expr"}, "the dice case")
    dist = dice(case.get("expr"), "the dice case")
    return {"mean": mean_of(dist), "pmf": printed(dist)}


# ------------------------------------------------------------- a creature's turn
#
# A turn is a script: plays used in order on one target, all decided before the
# first roll. What an Action's result gives a later one is followed as an exact
# distribution of what is pending: {((card, traits it needs, lasts), Boons), ...}.

FREQUENCIES = {"at-will", "turn", "round", "encounter"}


def read_traits(value, where):
    if not isinstance(value, list):
        raise BadCase(f"the traits of {where} must be a list, got {value!r}")
    for trait in value:
        # A capital or a space would hide a [Strike] from every rule about it.
        if not isinstance(trait, str) or not trait or trait != trait.strip().lower():
            raise BadCase(f"a trait of {where} must be a lowercase word, got {trait!r}")
    return frozenset(value)


def damage_mean(rows, where):
    return fsum(mean_of(dist) for _, dist in read_damages(rows, where))


class Roll:
    """One roll of a play: its average damage and its Tiers, whatever the turn
    adds to it."""

    def __init__(self, row, traits, where):
        fields(row, {"roll", "tiers", "linked", "traits"}, where)
        self.case = row.get("roll")
        if not isinstance(self.case, dict) or self.case.get("kind") not in ("odds", "save"):
            raise BadCase(f"'roll' of {where} must be an odds or a save case with its 'kind'")
        self.is_save = self.case["kind"] == "save"
        self.linked = flag(row, "linked", where)
        if "traits" in row and not self.linked:
            raise BadCase(f"{where} has its own traits but isn't linked")
        self.traits = read_traits(row["traits"], where) if "traits" in row else traits
        tiers = fields(row.get("tiers", {}), set(TIERS), f"'tiers' of {where}")
        worth = [damage_mean(tiers.get(t, []), f"tier {t!r} of {where}") for t in TIERS]
        # 01-roll.md, Critical and Save Actions: as in do_hit, the row joins the
        # Tier 3, and a [Save] Action has none.
        worth[3] = worth[2] + (0.0 if self.is_save else worth[3])
        self.worth = worth
        self.known = {}
        self.result(0, 0, False)    # refuses a bad roll even when it is never made

    def result(self, boons, banes, doomed):
        """(average damage, (chance of Tier 1, of Tier 2, of Tier 3))."""
        key = (boons, banes, doomed)
        if key not in self.known:
            # 01-roll.md, Save Actions, Your side: what the turn adds is on your
            # roll, so on a [Save] Action it goes to "own": a Boon there only
            # cancels your Banes, a Bane left "gives every target 1 Boon on its
            # Save", and "if your roll would be Doomed, their Saves are Favored."
            case = dict(self.case)
            side = dict(case.get("own", {})) if self.is_save else case
            side["boons"] = side.get("boons", 0) + boons
            side["banes"] = side.get("banes", 0) + banes
            side["doomed"] = side.get("doomed", False) or doomed
            if self.is_save:
                case["own"] = side
            c = save_chances(case) if self.is_save else odds_chances(case)
            # 01-roll.md, Critical: "On a Critical you get the Tier 3 result".
            self.known[key] = (fsum(p * w for p, w in zip(c, self.worth)),
                               (c[0], c[1], c[2] + c[3]))
        return self.known[key]


class Play:
    def __init__(self, obj, number):
        where = f"play {number}"
        fields(obj, {"name", "ap", "frequency", "traits", "rolls", "sure", "gives",
                     "moves", "still"}, where)
        self.name = obj.get("name")
        if not isinstance(self.name, str) or not self.name:
            raise BadCase(f"{where} needs a 'name'")
        where = f"{where} ({self.name})"
        self.ap = whole(obj, "ap", where, 0, required=True)
        self.frequency = obj.get("frequency")
        if not isinstance(self.frequency, str) or self.frequency not in FREQUENCIES:
            raise BadCase(f"unknown or missing frequency {self.frequency!r} in {where}")
        self.at_will = self.frequency == "at-will"
        if self.at_will and self.ap == 0:
            raise BadCase(f"{where} is At-will for 0 AP: a turn of it never ends")
        self.traits = read_traits(obj.get("traits"), where)
        self.strike = "strike" in self.traits
        self.moves, self.still = flag(obj, "moves", where), flag(obj, "still", where)
        rolls = obj.get("rolls", [])
        if not isinstance(rolls, list):
            raise BadCase(f"'rolls' of {where} must be a list")
        self.rolls = [Roll(r, self.traits, f"roll {i} of {where}") for i, r in enumerate(rolls)]
        self.own_rolls = any(not r.linked for r in self.rolls)
        self.sure = damage_mean(obj.get("sure", []), f"'sure' of {where}")
        self.gift, self.boons = None, (0, 0, 0)
        if "gives" in obj:
            of = f"'gives' of {where}"
            gives = fields(obj["gives"], {"to", "boons", "lasts"}, of)
            to = tuple(sorted(read_traits(gives.get("to"), of)))
            self.gift = (self.name, to, flag(gives, "lasts", of))
            if self.rolls:
                table = fields(gives.get("boons"), {"t1", "t2", "t3"}, f"'boons' of {of}")
                self.boons = tuple(whole(table, t, of, 0) for t in ("t1", "t2", "t3"))
            else:
                self.boons = (whole(gives, "boons", of, 0, required=True),) * 3


def read_plays(case, where):
    ap = whole(case, "ap", where, 0, required=True)
    rows = case.get("plays")
    if not isinstance(rows, list):
        raise BadCase(f"{where} needs a list of 'plays'")
    plays = [Play(row, i) for i, row in enumerate(rows)]
    named = {}
    for play in plays:
        # 01-roll.md, Reading an Action: "The Frequency counts every use of the
        # card, whichever Version or Mode." So one card has one Frequency.
        if named.setdefault(play.name, play.frequency) != play.frequency:
            raise BadCase(f"two Versions of {play.name!r} have different frequencies")
    return ap, plays


# What the turn has spent: AP left, Strikes made, At-will [Strike] Actions made,
# uses of every other card (sorted pairs), and whether the creature has moved.

def fresh(ap):
    return (ap, 0, 0, (), False)


def use(play, spent, first):
    """(the rule it breaks or None, what is spent after it, Banes, Doomed)."""
    left, strikes, repeats, uses, moved = spent
    used = dict(uses).get(play.name, 0)

    # 02-turns.md, Action Points: "You spend Action Points (AP) to do things on
    # your turn". A Turn With 0 AP: "If you have 0 AP when your turn starts ... you
    # can't take any Action in it, not even a 0 AP Action".
    if play.ap > left or (first and left == 0):
        return "ap", spent, 0, False
    # 07-traits.md, Strike: "You can make at most 3 Strikes per turn." "A Strike
    # made as a Linked Action counts toward neither": only the play's own traits
    # are read here. An Action with several rolls is one Strike: "A Strike is an
    # Action with the Strike trait".
    if play.strike and strikes >= 3:
        return "strikes", spent, 0, False
    # 02-turns.md, Frequency: "Turn (once per turn), Round (once per round),
    # Encounter (once per encounter)": within one turn, each is once.
    # CHOICE: nothing was spent before this turn starts.
    if not play.at_will and used:
        return "frequency", spent, 0, False
    # The play's own words: it can't be used after the creature has moved.
    if play.still and moved:
        return "still", spent, 0, False

    # 02-turns.md, At-will: "each use after the first in a turn adds 1 Bane to the
    # roll. An At-will [Strike] Action used again is Doomed instead". 07-traits.md,
    # Strike: "All At-will [Strike] Actions share one At-will count: your second
    # and your third At-will [Strike] in a turn are Doomed, even if they are
    # different Actions." 02-turns.md again: "Each At-will Action has its own
    # count, except At-will [Strike] Actions, which share one".
    # CHOICE: the Banes of a third use are 2. 09-glossary.md, At-will: "1 Bane for
    # each use after the first in a turn". (The other reading: always 1.)
    # A [Strike] of another Frequency counts as one of the 3, not as a repeat.
    banes, doomed = 0, False
    if play.at_will and play.strike:
        doomed = repeats > 0
        repeats += 1
    else:
        if play.at_will:
            banes = used
        uses = tuple(sorted({**dict(uses), play.name: used + 1}.items()))
    return None, (left - play.ap, strikes + play.strike, repeats, uses,
                  moved or play.moves), banes, doomed


def fits(effect, traits):
    # 01-roll.md, Rules Language: "Traits inside one pair of brackets ... mean an
    # Action with all of those traits".
    return traits.issuperset(effect[1])


def sum_boons(effects):
    """The Boons of the pending effects that reach one roll."""
    # 02-turns.md, Stacking: "The same effect doesn't stack. ... the effect of one
    # card [is] one effect", "only the highest value applies"; "the same card used
    # twice gives its unnamed Boon once, before Boons and Banes add up."
    best = {}
    for (card, _, _), boons in effects:
        best[card] = max(best.get(card, 0), boons)
    # Same place: "Different effects add up." 01-roll.md, Named Boons and Banes:
    # "Boons and Banes without a name always add up"; the 4 that count are taken
    # after the cancelling, in net_boons.
    return sum(best.values())


def add_effect(pending, gift, boons):
    if not boons:
        return pending
    # Of two that one card gave for the same Action, the lower never shows: both
    # end together.
    held = dict(pending)
    held[gift] = max(held.get(gift, 0), boons)
    return tuple(sorted(held.items()))


def resolve(play, banes, doomed, before):
    """(average damage, {pending effects: chance} after it) of one use."""
    parts, after = [play.sure], {}

    def takes(effect):
        # 02-turns.md, Your Next Action: "you must make that Action before the end
        # of your current turn. If you don't, the effect is wasted." The first
        # Action with the traits is that Action, even if it rolls nothing.
        # CHOICE: an Action that fits but rolls only through a Linked Action that
        # fits too leaves the Boon to that roll: the Linked Action "is part of the
        # original Action" (Linked Actions).
        return (not effect[2] and fits(effect, play.traits) and
                (play.own_rolls or not any(fits(effect, r.traits) for r in play.rolls)))

    for start, chance in before.items():
        # CHOICE: a Boon on an Action is on every roll of its own that it makes
        # (01-roll.md, Rolls: "helps every Action with the Weapon trait, whatever
        # it rolls"), not on its Linked Actions, which are Actions themselves.
        taken = [(e, b) for e, b in start if takes(e)]
        now = {tuple((e, b) for e, b in start if not takes(e)): chance}
        if play.gift and not play.rolls:
            now = {add_effect(s, play.gift, play.boons[0]): p for s, p in now.items()}
        for i, roll in enumerate(play.rolls):
            then = {}
            for state, p in now.items():
                if roll.linked:
                    # 02-turns.md, Linked Actions: "It keeps its traits", and it
                    # counts "not toward its Frequency, the 3 Strikes of the turn,
                    # or the At-will count". At-will: "This doesn't apply to Linked
                    # Actions." So no repeat touches its roll.
                    boons = sum_boons([(e, b) for e, b in state if fits(e, roll.traits)])
                    state = tuple((e, b) for e, b in state if e[2] or not fits(e, roll.traits))
                    mean, tiers = roll.result(boons, 0, False)
                else:
                    boons = sum_boons(taken + [(e, b) for e, b in state
                                               if e[2] and fits(e, roll.traits)])
                    mean, tiers = roll.result(boons, banes, doomed)
                parts.append(p * mean)
                # 02-turns.md, Effect Timing: what a Tier gives "happens after the
                # damage is applied", so it is there for a Linked Action that comes
                # next in the same play. The play's own later rolls are no "next
                # Action": only an effect that lasts reaches them.
                for tier, q in enumerate(tiers):
                    gives = play.boons[tier] if i == 0 and play.gift else 0
                    if q:
                        new = add_effect(state, play.gift, gives)
                        then[new] = then.get(new, 0.0) + p * q
            now = then
        for state, p in now.items():
            after[state] = after.get(state, 0.0) + p
    return fsum(parts), after


def do_turn(case):
    fields(case, {"kind", "ap", "plays", "script"}, "the turn case")
    ap, plays = read_plays(case, "the turn case")
    script = case.get("script")
    if not isinstance(script, list):
        raise BadCase("the turn case needs a list 'script'")
    for i in script:
        if type(i) is not int or not 0 <= i < len(plays):
            raise BadCase(f"{i!r} in 'script' isn't the number of a play")
    spent, pending, parts = fresh(ap), {(): 1.0}, []
    for n, i in enumerate(script):
        why, spent, banes, doomed = use(plays[i], spent, n == 0)
        if why:
            return {"legal": False, "why": why}
        mean, pending = resolve(plays[i], banes, doomed, pending)
        parts.append(mean)
    return {"legal": True, "mean": fsum(parts), "parts": parts}


def do_best(case):
    fields(case, {"kind", "ap", "plays", "start"}, "the best case")
    ap, plays = read_plays(case, "the best case")
    start = case.get("start", "any")
    if start not in ("any", "move"):
        raise BadCase(f"'start' must be \"any\" or \"move\", got {start!r}")
    known = {}

    def best(spent, pending, first):
        """The most that the rest of a turn can deal. It depends only on what is
        spent and what is pending, so two roads to the same place are one."""
        key = (spent, tuple(sorted(pending.items())), first)
        if key not in known:
            top = 0.0
            for play in plays:
                if first and start == "move" and not play.moves:
                    continue
                why, left, banes, doomed = use(play, spent, first)
                if not why:
                    mean, after = resolve(play, banes, doomed, pending)
                    top = max(top, mean + best(left, after, False))
            known[key] = top
        return known[key]

    return {"mean": best(fresh(ap), {(): 1.0}, True)}


# ----------------------------------------------------- how long a creature lasts

TURNS_SHOWN = 6


def turn_dists(rows, by_ticks, where):
    """For each roll of a turn, [(what it takes off, chance)] without the zeros."""
    if not isinstance(rows, list) or not rows:
        raise BadCase(f"{where} must be a list with a roll in it")
    rolls = []
    for i, row in enumerate(rows):
        fields(row, {"roll", "tiers"}, f"roll {i} of {where}")
        hit = hit_dists({"kind": "hit", **row})
        # 14-bestiary.md, Ticks: "An Action that damages a Minion removes ticks
        # equal to its Tier ..., once an Action, whatever the Action does", and
        # a [Save] Action's turned over: both are in hit_dists.
        # CHOICE: each roll of the list is an Action of its own.
        dist = dict(enumerate(hit["ticks"])) if by_ticks else hit["pmf"]
        rolls.append([(v, p) for v, p in dist.items() if v > 0 and p > 0])
    return rolls


def do_drop(case):
    fields(case, {"kind", "health", "ticks", "turn"}, "the drop case")
    if ("health" in case) == ("ticks" in case):
        raise BadCase("the drop case needs 'health' or 'ticks', and not both")
    by_ticks = "ticks" in case
    start = whole(case, "ticks" if by_ticks else "health", "the drop case", 1)
    rolls = turn_dists(case.get("turn"), by_ticks, "the turn of the drop case")
    if not any(rolls):
        raise BadCase("this turn never deals damage: the creature is never Down")

    # 04-health.md, Health Pool: "All damage reduces the same Health Pool."
    # Going Down: "When your total damage equals or goes above your Health Pool,
    # you are Down." Ticks: "when it has none left, it goes Down."
    # With `left` to go, a turn's rolls can all miss, which brings back the same
    # place. So with c the cost of each roll plus all that follows a hit of it, and
    # m its chance of a miss, the count is (c0 + m0 c1 + m0 m1 c2 ...) divided by
    # the chance that the turn has a hit.
    hurts = [fsum(p for _, p in roll) for roll in rolls]
    n = len(rolls)

    def expected(cost):
        # after[k][left]: what is still to count before roll k
        after = [[0.0] * (start + 1) for _ in range(n)]
        for left in range(1, start + 1):
            here = [cost[k] + fsum(p * after[(k + 1) % n][left - v]
                                   for v, p in rolls[k] if v < left) for k in range(n)]
            for k in range(n):
                missed, total, some = 1.0, [], []
                for j in range(k, k + n):
                    total.append(missed * here[j % n])
                    some.append(missed * hurts[j % n])
                    missed *= 1 - hurts[j % n]
                after[k][left] = fsum(total) / fsum(some)
        return after[0][start]

    down, by, places = 0.0, [], {start: 1.0}
    for _ in range(TURNS_SHOWN):
        for roll, hurt in zip(rolls, hurts):
            then = {left: q * (1 - hurt) for left, q in places.items()}
            for left, q in places.items():
                for v, p in roll:
                    if v >= left:
                        down += q * p
                    else:
                        then[left - v] = then.get(left - v, 0.0) + q * p
            places = then
        by.append(down)
    return {"hits": expected([1.0] * n), "turns": expected([1.0] + [0.0] * (n - 1)), "by": by}


# The chapters only write "@@CARD:Shake Off@@" and "@@CARD:Break Free@@". The words
# marked CARD below are those two cards' text as the asker gave it, not read here.

def repeat_banes(uses_before):
    # 02-turns.md, At-will: "each use after the first in a turn adds 1 Bane to the
    # roll". CARD: both are At-will for 1 AP, and neither has the Strike trait, so a
    # repeat is never Doomed instead.
    # CHOICE: they add up, as in use(): "1 Bane for each use after the first".
    return uses_before


def do_linger(case):
    where = "the linger case"
    fields(case, {"kind", "dice", "save", "dc", "turns", "tries"}, where)
    dist = dice(case.get("dice"), where)
    save = whole(case, "save", where)
    # 08-conditions.md, Lingering: "its Save is against DC 13, or the DC the
    # Lingering writes".
    dc = whole(case, "dc", where) if "dc" in case else 13
    turns = whole(case, "turns", where, 0, required=True)
    tries = whole(case, "tries", where, 0, required=True)
    if tries > 4:
        raise BadCase(f"'tries' in {where} must be 4 or less, got {tries}")

    # Same place: "at the end of each of your turns, you take X damage, a number or
    # dice rolled each time."
    full = fsum(max(0, v) * p for v, p in dist.items())
    # 01-roll.md, Rounding: "Round up by default", "halved, 1 damage is still 1".
    # CHOICE: "half the Lingering" is half of the damage rolled that time.
    half = fsum((max(0, v) + 1) // 2 * p for v, p in dist.items())

    # One turn that starts with the Lingering.
    # CHOICE: the repeat's Bane is on the Save. CARD: "The target makes a Save", here
    # its own user, and a Save is a Roll (01-roll.md, Rolls), the only one the Action
    # has. It isn't turned around into a Boon: that is for "an Action with the Save
    # trait", and this card's one trait is Handle.
    damage, used, held = 0.0, 0.0, 1.0
    for before in range(tries):
        used += held
        c = odds_chances({"mod": save, "dc": dc, "banes": repeat_banes(before)})
        # CARD: "Tier 1: no effect. Tier 2: it takes half the Lingering at the end of
        # the current turn, then the Lingering ends. Tier 3: the Lingering ends."
        # After a Tier 2 the half replaces that turn's whole damage.
        damage += held * c[1] * half
        held *= c[0]
    damage += held * full
    # Every turn it is still there is that turn again: the count of Banes starts
    # anew ("in a turn").
    reached = fsum(held ** t for t in range(turns))
    return {"damage": damage * reached, "tries": used * reached}


def do_free(case):
    where = "the free case"
    fields(case, {"kind", "mod", "dc", "ap"}, where)
    mod, dc = whole(case, "mod", where), whole(case, "dc", where, required=True)
    held, free = 1.0, []
    # 08-conditions.md, Immobilized: Break Free is "the one Move Action you can use
    # while Immobilized". 09-glossary.md: "1 AP [Move], a Body or Instinct roll
    # against the Action DC". CARD: "Tier 1: no effect: you stay Immobilized. Tier 2
    # and Tier 3: you are no longer Immobilized".
    for before in range(whole(case, "ap", where, 0, required=True)):
        c = odds_chances({"mod": mod, "dc": dc, "banes": repeat_banes(before)})
        free.append(held * fsum(c[1:]))
        held *= c[0]
    return {"free": free, "never": held}


# ------------------------------------------------- who goes first, and a line-up

def do_first(case):
    where = "the first case"
    fields(case, {"kind", "pcs", "enemies"}, where)
    sides = []
    for key in ("pcs", "enemies"):
        mods = case.get(key)
        if not isinstance(mods, list) or not mods or any(type(m) is not int for m in mods):
            raise BadCase(f"{key!r} in {where} must be a list of whole numbers")
        sides.append(mods)
    pcs, enemies = sides
    # 02-turns.md, Initiative: "every creature rolls Initiative. Initiative is a
    # Check": 2d12 with its explosions and a Modifier. A Check's Tiers and Doubles
    # play no part: "The total is the creature's initiative."
    dist = [(total, fsum(by_kind)) for total, by_kind in roll_table("normal")]
    upto, chance, seen = {}, dict(dist), []
    for total, p in dist:
        seen.append(p)
        upto[total] = fsum(seen)
    top = dist[-1][0]

    def at_most(mods, total, mod):
        """Chance that no roll of `mods` beats `total` made with `mod`."""
        out = 1.0
        for m in mods:
            # Same place, Ties: "broken by the higher Attribute Modifier used for
            # the Initiative roll".
            most = total - m - (0 if m <= mod else 1)
            out *= upto[min(most, top)] if most >= 2 else 0.0
        return out

    # "The group with the highest single result goes first." Ties: "If they are
    # still tied, the Friendly creature ... goes first": so the PCs go first when no
    # enemy beats their best (total, Modifier), equal ones included.
    parts = []
    for mod in sorted(set(pcs)):
        same = pcs.count(mod)
        for value in chance:
            total = value + mod
            # The PCs' best is exactly this: none beats it, less all are under it.
            others = at_most([m for m in pcs if m != mod], total, mod)
            under = upto[value] - chance[value]
            best = others * (upto[value] ** same - under ** same)
            parts.append(best * at_most(enemies, total, mod))
    return {"pcs": fsum(parts)}


def number(obj, key, where, required=False, most=None):
    if key not in obj and not required:
        return 0
    value = obj.get(key)
    if type(value) not in (int, float) or not 0 <= value < float("inf") or \
            (most is not None and value > most):
        raise BadCase(f"{key!r} in {where} isn't a number it can be: {value!r}")
    return value


class LineUp:
    """The enemies as the PCs kill them, in order. At any moment enemy `at` is the
    target with `left` to go, and every enemy before it is Down."""

    def __init__(self, case):
        where = "the lineup case"
        fields(case, {"kind", "pcs", "first", "next", "enemies"}, where)
        self.pcs = whole(case, "pcs", where, 1, required=True)
        self.first = number(case, "first", where, required=True, most=1)
        self.next = flag(case, "next", where)
        rows = case.get("enemies")
        if not isinstance(rows, list) or not rows:
            raise BadCase(f"{where} needs a list of 'enemies' with one in it")
        self.size, self.rolls, self.miss, self.damage, self.once = [], [], [], [], []
        units, known = [], {}
        for i, row in enumerate(rows):
            of = f"enemy {i}"
            fields(row, {"health", "ticks", "damage", "once", "squad", "turn"}, of)
            if ("health" in row) == ("ticks" in row):
                raise BadCase(f"{of} needs 'health' or 'ticks', and not both")
            by_ticks = "ticks" in row
            self.size.append(whole(row, "ticks" if by_ticks else "health", of, 1))
            self.damage.append(number(row, "damage", of, required=True))
            self.once.append(number(row, "once", of))
            key = json.dumps([by_ticks, row.get("turn")], sort_keys=True)
            if key not in known:
                known[key] = turn_dists(row.get("turn"), by_ticks, f"the turn on {of}")
            rolls = known[key]
            if not any(rolls):
                raise BadCase(f"{of} can never be killed")
            self.rolls.append(rolls)
            self.miss.append([1 - fsum(p for _, p in roll) for roll in rolls])
            # 14-bestiary.md, Squads: "Minions act in squads of up to 2. A squad
            # takes one place in its side's turn order".
            squad = row.get("squad")
            if "squad" in row and (not isinstance(squad, str) or not squad or not by_ticks):
                raise BadCase(f"'squad' of {of} must be a name, and only a Minion (ticks) has one")
            units.append(squad if squad is not None else i)
        self.rolls_each = len(self.rolls[0])
        if any(len(r) != self.rolls_each for r in self.rolls):
            raise BadCase("the enemies' 'turn' lists have different lengths")
        if any(units.count(u) > 2 for u in units):
            raise BadCase("a squad has up to 2 Minions")
        last = {u: i for i, u in enumerate(units)}
        # ends[i]: when enemy i goes Down, nobody is left in its place
        self.ends = [last[u] == i for i, u in enumerate(units)]
        # standing[i]: places still filled while enemy i is the target
        self.standing = [sum(self.ends[i:]) for i in range(len(units))]
        self.count, self.units = len(units), len(last)
        # 02-turns.md, Places: "Every group has as many places in the turn order as
        # the largest group has creatures when Initiative is rolled (a squad counts
        # as one)."
        self.places = max(self.pcs, self.units)

    def pc_turns_before(self, place, pcs_first):
        """PC turns of the round done when the enemies' `place` (from 0) comes."""
        # Same place, Initiative: "the groups take turns, one creature at a time".
        # The example: "NPC1, PC1, NPC2, PC2, NPC3, PC3, empty, PC4": a side's empty
        # places are its last ones, "and it is skipped".
        return min(place + (1 if pcs_first else 0), self.pcs)

    def visits(self):
        """[{(at, left): how often}] for each PC of the round: how many rounds,
        counted over the whole fight, that PC's turn finds the enemies like that.

        A turn can change nothing, so each place comes back to itself; the
        sums that this makes are closed, not cut off."""
        n, phases = self.rolls_each, self.pcs * self.rolls_each
        come = {(0, self.size[0]): [1.0] + [0.0] * (phases - 1)}
        out = [{} for _ in range(self.pcs)]
        for at in range(self.count):
            miss, rolls = self.miss[at], self.rolls[at]
            some, kept = [], 1.0        # the chance that a whole round changes it
            for f in range(phases):
                some.append(kept * (1 - miss[f % n]))
                kept *= miss[f % n]
            changes = fsum(some)
            for left in range(self.size[at], 0, -1):
                into = come.pop((at, left), None)
                if into is None:
                    continue
                around = 0.0
                for f in range(phases):
                    around = (around + into[f]) * miss[f % n]
                here = around / changes + into[0]
                for f in range(phases):
                    if f:
                        here = here * miss[(f - 1) % n] + into[f]
                    if f % n == 0:
                        out[f // n][at, left] = here
                    for v, p in rolls[f % n]:
                        to = (at, left - v) if v < left else (at + 1, None)
                        if to[1] is None:
                            if at + 1 == self.count:
                                continue
                            to = (at + 1, self.size[at + 1])
                        if to not in come:
                            come[to] = [0.0] * phases
                        come[to][(f + 1) % phases] += here * p
        return out

    def pc_turn(self, before):
        """One PC's turn on {(at, left, waiting): weight}. `waiting` is how many of
        the enemies' filled places haven't acted this round ("next" only)."""
        for m in range(self.rolls_each):
            after = {}
            for (at, left, waiting), w in before.items():
                key = (at, left, waiting)
                after[key] = after.get(key, 0.0) + w * self.miss[at][m]
                killed = 0.0
                for v, p in self.rolls[at][m]:
                    if v < left:
                        key = (at, left - v, waiting)
                        after[key] = after.get(key, 0.0) + w * p
                    else:
                        killed += w * p
                if killed and at + 1 < self.count:
                    # The one that goes Down is as likely as any other standing one
                    # to be among those that wait: the order is random.
                    waits = waiting / self.standing[at] if self.ends[at] else 0.0
                    for less, q in ((1, waits), (0, 1 - waits)):
                        if q:
                            key = (at + 1, self.size[at + 1], waiting - less)
                            after[key] = after.get(key, 0.0) + killed * q
            before = after
        return before

    def up(self, state):
        """[weight of enemy i being up]: it is, while the target isn't past it."""
        reach = [0.0] * self.count
        for key, w in state.items():
            reach[key[0]] += w
        return [fsum(reach[:i + 1]) for i in range(self.count)]

    def as_written(self):
        """(turns, chance of a turn) of each enemy, its place empty when it is Down."""
        # 02-turns.md, Places: "When an NPC goes Down ... its place becomes empty:
        # its group doesn't send another creature in its place."
        often = [self.up(v) for v in self.visits()]
        state = {(0, self.size[0], 0): 1.0}
        early = [self.up(state)]        # in round 1, after 0, 1, 2 ... PC turns
        for _ in range(self.pcs):
            state = self.pc_turn(state)
            early.append(self.up(state))
        turns, some = [[] for _ in self.size], [[] for _ in self.size]
        for pcs_first, chance in ((True, self.first), (False, 1 - self.first)):
            for place in range(self.units):
                c, w = self.pc_turns_before(place, pcs_first), chance / self.units
                for i in range(self.count):
                    # After all the round's PCs is before the next round's first:
                    # the same moments, without the start of the fight.
                    rounds = often[c][i] if c < self.pcs else often[0][i] - early[0][i]
                    turns[i].append(w * rounds)
                    # An enemy that is Down when its first turn comes never has one.
                    some[i].append(w * early[c][i])
        return [fsum(t) for t in turns], [fsum(s) for s in some]

    def one_round(self, starts, pcs_first):
        """[turns each enemy takes] in a round that starts with these weights, when
        each place is given to the next living one."""
        state = {(at, left, self.standing[at]): w for (at, left), w in starts.items()}
        turns, done = [[] for _ in self.size], 0
        for place in range(self.places):
            while done < self.pc_turns_before(place, pcs_first):
                state = self.pc_turn(state)
                done += 1
            after = {}
            for (at, left, waiting), w in state.items():
                if not waiting:
                    continue        # nobody else acts this round
                # The order being random, each one standing is as likely as another
                # to be the one that acts now. All its squad that is up acts.
                for i in range(at, self.count):
                    turns[i].append(w / self.standing[at])
                key = (at, left, waiting - 1)
                after[key] = after.get(key, 0.0) + w
            state = after
        return [fsum(t) for t in turns]

    def closing_up(self):
        """The same as as_written, each place given to the next living one."""
        # There are at least as many places as enemies to fill them, so one that is
        # up all round has acted in it: a first turn is in round 1 or never. And who
        # is Down doesn't depend on the enemies' order, so one order for the whole
        # fight and a new one each round have the same averages.
        starts = self.visits()[0]
        turns, some = [0.0] * self.count, [0.0] * self.count
        for pcs_first, chance in ((True, self.first), (False, 1 - self.first)):
            if chance:
                a = self.one_round(starts, pcs_first)
                b = self.one_round({(0, self.size[0]): 1.0}, pcs_first)
                turns = [x + chance * y for x, y in zip(turns, a)]
                some = [x + chance * y for x, y in zip(some, b)]
        return turns, some


def do_lineup(case):
    fight = LineUp(case)
    turns, some = fight.closing_up() if fight.next else fight.as_written()
    return {"turns": turns, "any": some,
            "damage": fsum(d * t + o * s for d, t, o, s in
                           zip(fight.damage, turns, fight.once, some))}


KINDS = {
    "odds": lambda c: show_chances(odds_chances(c)),
    "save": lambda c: show_chances(save_chances(c)),
    "dice": do_dice,
    "hit": do_hit,
    "turn": do_turn,
    "best": do_best,
    "drop": do_drop,
    "linger": do_linger,
    "free": do_free,
    "first": do_first,
    "lineup": do_lineup,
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

    # --- a turn. Rolls whose averages are counted on the 144 pairs of two d12:
    # out(12): DC 900, Tier 2 only by Doubles, so 12 x 1/12 = 1; Doomed has none: 0.
    # near(k): DC -14 - k and 144 on a Critical: every pair but those without
    #   Doubles that fall short of DC + 20. At DC -14 that is a total under 6: 3 (2
    #   pairs), 4 (2, 2-2 being Doubles), 5 (4): 136. Each Boon moves it by one:
    #   140 with 1, 142 with 2, 144 with 3 or 4.
    row = lambda d: [{"pool": "V", "sub": "Sl", "dice": str(d)}]
    out = lambda d, **k: {"roll": {"kind": "odds", "dc": 900}, "tiers": {"t2": row(d)}, **k}
    near = lambda k=0, **r: {"roll": {"kind": "odds", "dc": -14 - k},
                             "tiers": {"crit": row(144)}, **r}

    def play(name, ap, frequency, traits="", rolls=(), **more):
        return {"name": name, "ap": ap, "frequency": frequency, "traits": traits.split(),
                "rolls": list(rolls), **more}

    def turn(plays, script, ap=4):
        return judge({"kind": "turn", "ap": ap, "plays": plays, "script": script})

    parts = lambda *a, **k: turn(*a, **k)["parts"]
    best = lambda plays, ap=4, **k: judge({"kind": "best", "ap": ap, "plays": plays, **k})["mean"]

    def broken(name, got, why):
        nonlocal failed, done
        done += 1
        if got != {"legal": False, "why": why}:
            failed += 1
            print(f"FAIL {name}: got {got}, expected {why}")

    claw = play("Claw", 1, "at-will", "strike melee", [out(12)])
    spit = play("Spit", 1, "at-will", "strike ranged", [out(24)])
    advance = play("Advance", 1, "at-will", "move", moves=True)
    big = play("Maul", 2, "round", "strike melee", sure=row(3))
    check("no script", turn([claw], [])["mean"], 0)
    # "the first roll is normal, and the second and the third are Doomed"
    check("Strike repeats", parts([claw], [0, 0, 0]), [1, 0, 0])
    check("one shared count", parts([claw, spit], [1, 0]), [2, 0])
    check("a Round Strike is no repeat", parts([claw, big], [1, 0, 0]), [3, 1, 0])
    # Another At-will Action takes Banes: DC -18 with 0, 1 and 2 Banes loses to 20
    # above the DC no pair, none (1-1 is Doubles), and 1-2 and 2-1; with 3 also 1-3
    # and 3-1. 144 on a Critical: 144, 144, 142, 140.
    glare = play("Glare", 1, "at-will", "power", [near(4)])
    check("Banes add up", parts([glare], [0, 0, 0, 0]), [144, 144, 142, 140])
    check("a count each", parts([glare, {**glare, "name": "Stare"}], [0, 1, 0, 1]), [144] * 4)
    check("Versions share it", parts([glare, {**glare, "ap": 2}], [0, 0, 1]), [144, 144, 142])
    # [Save] Actions, DC 900: the target's Tier 1 is 11/12; Favored, 110/144.
    howl = play("Howl", 1, "at-will", "strike save", [
        {"roll": {"kind": "save", "mod": 889}, "tiers": {"t1": row(144)}}])
    check("a Save repeated", parts([howl], [0, 0]), [132, 110])
    # DC 5: a Tier 1 is a total of 3 or 4 without Doubles, 4 pairs; with 1 Boon on
    # the Save (your Bane) only the 2 that make 3. Your Boon cancels that Bane, and
    # does nothing with no Bane to cancel.
    gas = play("Gas", 1, "at-will", "save", [
        {"roll": {"kind": "save", "mod": -6}, "tiers": {"t1": row(144)}}])
    aim = play("Aim", 1, "turn", gives={"to": ["save"], "boons": 1})
    check("a Save's Bane", parts([gas, aim], [0, 0]), [4, 2])
    check("a Save's Boon", parts([gas, aim], [0, 1, 0]), [4, 0, 4])
    check("a Save's lone Boon", parts([gas, aim], [1, 0]), [0, 4])

    # What one Action gives the next.
    hit1, hit2 = (play(n, 1, "turn", "strike melee", [near()]) for n in ("Cut", "Stab"))
    sure_roll = lambda: {"roll": {"kind": "odds", "dc": -18}}
    feint = play("Feint", 1, "at-will", "mind", [sure_roll()],
                 gives={"to": ["strike"], "boons": {"t2": 1, "t3": 2}})
    check("next Action only", parts([feint, hit1, hit2], [0, 1, 2]), [0, 142, 136])
    lasting = {**feint, "gives": {**feint["gives"], "lasts": True}}
    check("it lasts", parts([lasting, hit1, hit2], [0, 1, 2]), [0, 142, 142])
    check("Stacking, one card", parts([feint, hit1], [0, 0, 1]), [0, 0, 142])
    check("Stacking, two cards", parts([feint, {**feint, "name": "Bluff"}, hit1], [0, 1, 2]),
          [0, 0, 144])
    # 3 + 3 Boons count 4: DC -10 becomes DC -14, 136 (6 would give 142).
    cry = play("Cry", 1, "turn", gives={"to": ["strike"], "boons": 3})
    far = play("Far", 1, "turn", "strike", [near(-4)])
    check("4 Boons at most", parts([cry, {**cry, "name": "Yell"}, far], [0, 1, 2]), [0, 0, 136])
    # 2 Boons on a Tier 2, 1 chance in 12: 136 + 6/12. Two tries, 23/144 for one of
    # them (the second one's Bane doesn't matter at DC 900): 136 + 6 x 23/144.
    trick = play("Trick", 1, "at-will", "mind", [{"roll": {"kind": "odds", "dc": 900}}],
                 gives={"to": ["strike"], "boons": {"t2": 2}})
    check("a chance of Boons", parts([trick, hit1], [0, 1]), [0, F(273, 2)])
    check("two chances", parts([trick, hit1], [0, 0, 1]), [0, 0, 136 + F(138, 144)])
    need_both = {**cry, "gives": {"to": ["strike", "ranged"], "boons": 3}}
    check("all the traits", parts([need_both, hit1], [0, 1]), [0, 136])
    # An Action uses the old Boon, then gives its own: 136, 140, 140.
    press = [play(n, 1, "turn", "strike", [near()], gives={"to": ["strike"], "boons": {"t3": 1}})
             for n in ("One", "Two", "Three")]
    check("a run of Boons", parts(press, [0, 1, 2]), [136, 140, 140])

    # Linked Actions: no count, no Doomed, but the Boon on the next [Strike].
    charge = play("Charge", 2, "round", "move", [out(12, linked=True, traits=["strike"])], moves=True)
    check("Linked, then a first use", parts([charge, claw], [0, 1, 1]), [1, 1, 0])
    check("Linked after a use", parts([charge, claw], [1, 0, 1]), [1, 1, 0])
    rush = play("Rush", 1, "round", "move", [near(linked=True, traits=["strike"])], moves=True)
    check("a Linked roll takes the Boon", parts([feint, rush, hit1], [0, 1, 2]), [0, 142, 136])
    # Two rolls of its own both have the Boon; the Linked one after them doesn't.
    flurry = play("Flurry", 2, "round", "strike", [near(), near(), near(linked=True)])
    check("the Action's own rolls", parts([feint, flurry], [0, 1]), [0, 142 + 142 + 136])
    # Its own Tier 3 gives 2 Boons to the Linked Strike in it, not to its own second.
    combo = play("Combo", 2, "round", "strike", [near(4), near(), near(linked=True)],
                 gives={"to": ["strike"], "boons": {"t3": 2}})
    check("given inside the Action", parts([combo], [0]), [144 + 136 + 142])
    check("an Action with no roll wastes it",
          parts([cry, {**hit1, "name": "Pose", "rolls": []}, hit1], [0, 1, 2]), [0, 0, 136])

    # What breaks a rule, in the order ap, strikes, frequency, still.
    free = play("Snap", 0, "round", "strike")
    broken("ap", turn([big, claw], [0, 1, 1, 1]), "ap")
    broken("0 AP turn", turn([free], [0], ap=0), "ap")
    check("0 AP left", parts([claw, free], [0, 1], ap=1), [1, 0])
    broken("4 Strikes", turn([claw], [0, 0, 0, 0]), "strikes")
    broken("a 0 AP Strike too", turn([claw, free], [0, 0, 0, 1]), "strikes")
    broken("Round", turn([big], [0, 0]), "frequency")
    broken("Round, two Versions", turn([big, {**big, "ap": 1}], [0, 1]), "frequency")
    shot = play("Steady Shot", 1, "turn", "strike", [out(12)], still=True)
    broken("still", turn([advance, shot], [0, 1]), "still")
    check("still, then moves", parts([advance, shot], [1, 0]), [1, 0])

    # The best turn: Maul 3 + Claw 1, a second Claw being worth 0.
    check("best", best([claw, advance, big]), 4)
    check("best, moving first", best([claw, advance, big], start="move"), 4)
    check("best, moving first, 3 AP", best([claw, advance, big], ap=3, start="move"), 3)
    check("best, no move", best([claw, big], start="move"), 0)
    check("best, nothing", best([]), 0)
    # Feint first: 142 + 136 beats Cut + Stab + nothing, 136 + 136.
    check("best, Feint", best([hit1, feint, hit2], ap=3), 278)
    # Against every script, written out.
    every = [claw, trick, {**hit1, "still": True}, rush, press[0], free]
    for first in ("any", "move"):
        top, scripts = 0.0, [[]]
        while scripts:
            grown = []
            for s in scripts:
                r = turn(every, s)
                if r["legal"]:
                    if first == "any" or (s and every[s[0]].get("moves")):
                        top = max(top, r["mean"])
                    grown += [s + [i] for i in range(len(every))]
            scripts = grown
        check(f"best of every script, {first}", best(every, start=first), top)

    refused("0 AP At-will", {"kind": "best", "ap": 4, "plays": [play("Loop", 0, "at-will")]})
    refused("a key in a play", {"kind": "best", "ap": 4, "plays": [{**claw, "cost": 1}]})
    refused("a capital Strike", {"kind": "best", "ap": 4, "plays": [{**claw, "traits": ["Strike"]}]})
    refused("a script past the plays", {"kind": "turn", "ap": 4, "plays": [claw], "script": [1]})
    refused("start", {"kind": "best", "ap": 4, "plays": [], "start": "moves"})
    refused("two frequencies", {"kind": "best", "ap": 4, "plays": [claw, {**claw, "frequency": "turn"}]})
    refused("a plain number for a play that rolls", {"kind": "best", "ap": 4, "plays": [
        {**feint, "gives": {"to": ["strike"], "boons": 2}}]})

    # --- until it is Down. A sure Tier 3 (DC -18) or, at DC 900, 1 chance in 12.
    sure = lambda d: {"roll": {"kind": "odds", "dc": -18}, "tiers": {"t3": row(d)}}

    def drop(rolls, **k):
        r = judge({"kind": "drop", "turn": rolls, **k})
        return [r["hits"], r["turns"]] + r["by"]

    # 50 in tens is 5 hits, the 5th in the third turn ("equals or goes above").
    check("drop, sure", drop([sure(10)] * 2, health=50), [5, 3, 0, 0, 1, 1, 1, 1])
    check("drop, 1 more Health", drop([sure(10)] * 2, health=51), [6, 3, 0, 0, 1, 1, 1, 1])
    # One hit in 12 rolls; a turn of two rolls has one with 23/144. The roll that
    # hits is the 12th on average, whatever the turns.
    miss = F(121, 144)
    check("drop, 1 in 12", drop([out(12)] * 2, health=12),
          [12, F(144, 23)] + [1 - miss ** t for t in range(1, 7)])
    check("drop, two hits", drop([out(12)], health=13)[:4], [24, 24, 0, F(1, 144)])
    # The second roll deals nothing: 12 turns, 11 of them of two rolls, and 1.
    check("drop, a blank roll", drop([out(12), sure(0)], health=12)[:3], [23, 12, F(1, 12)])
    # Different rolls: 2 then 1 against 4 Health: 2, 1, 2: the third roll.
    check("drop, in order", drop([sure(2), sure(1)], health=4)[:4], [3, 2, 0, 1])
    # 1d4 a hit: 1 left 1; 2 left 1 + 1/4; 3 left 1 + (5/4 + 1)/4. Down in one:
    # 2/4; in two: all but 1 + 1, 1/16.
    check("drop, dice", drop([sure("1d4")], health=3)[:5],
          [F(25, 16), F(25, 16), F(1, 2), F(15, 16), 1])
    # Vigor and Resolve in one total: 3 + 4.
    both = sure(3)
    both["tiers"] = {"t3": row(3) + [{"pool": "R", "sub": "Ho", "dice": "4"}]}
    check("drop, both pools", drop([both], health=7)[0], 1)
    # Ticks at DC 13: Tier 1 (5/12) deals nothing, Tier 2 (85/216) takes 2, Tier 3
    # takes 3. With 1 left 12/7 rolls; with 3 left 12/7 x (1 + 85/216 x 12/7).
    d13 = {"roll": {"kind": "odds", "dc": 13}, "tiers": {"t2": row(1), "t3": row(1)}}
    check("ticks", drop([d13], ticks=3)[:3],
          [F(12, 7) * (1 + F(85, 216) * F(12, 7))] * 2 + [F(41, 216)])
    # A Save turned over: Tier 1 (5/12) takes 3, Tier 2 takes 2, Tier 3 (41/216)
    # deals nothing: 216/175 x (1 + 85/216 x 216/175).
    s13 = {"roll": {"kind": "save", "mod": 2}, "tiers": {"t1": row(9), "t2": row(9)}}
    check("ticks, Save", drop([s13], ticks=3)[:3],
          [F(216 * 260, 175 ** 2)] * 2 + [F(5, 12)])

    # --- a Lingering. 1d10 is 5.5 on average; halved and rounded up, (1 + 2 + 3 +
    # 4 + 5) x 2 / 10 = 3.
    linger = lambda *a: list(judge({"kind": "linger", **dict(
        zip(("dice", "save", "dc", "turns", "tries"), a))}).values())
    check("linger, never shaken", linger("1d10", 1, 13, 3, 0), [F(33, 2), 0])
    check("linger, sure Tier 3", linger("1d10", 0, -18, 3, 2), [0, 1])
    # DC 13: 5/12 stays, 85/216 halves.
    turn1 = F(11, 2) * F(5, 12) + 3 * F(85, 216)
    check("linger, one turn", linger("1d10", 0, 13, 1, 1), [turn1, 1])
    again = 1 + F(5, 12) + F(25, 144)
    check("linger, three turns", linger("1d10", 0, 13, 3, 1), [turn1 * again, again])
    # DC 5, pairs of 144: Tier 1 is a total of 3 or 4, no Doubles: 4. Tier 2 is 5 to
    # 11, 49 less 3-3, 4-4, 5-5, plus 1-1 and 2-2: 48. With the repeat's Bane, DC 6:
    # Tier 1 has the 4 pairs that make 5 too: 8. Tier 2 is 6 to 12, 56 less 3-3 to
    # 6-6, plus 1-1 and 2-2: 54. A Lingering of 3 halves to 2.
    check("linger, a repeat's Bane", linger("3", 0, 5, 1, 2),
          [2 * F(48, 144) + F(4, 144) * (2 * F(54, 144) + 3 * F(8, 144)), 1 + F(4, 144)])

    # --- Break Free at DC 5: held on 4 pairs, then with 1, 2 and 3 Banes on 8, 12
    # (a total of 6 without 3-3: 4 more) and 18 (6 that make 7).
    r = judge({"kind": "free", "dc": 5, "ap": 4})
    a, b, c, d = (F(x, 144) for x in (4, 8, 12, 18))
    check("free", r["free"], [1 - a, a * (1 - b), a * b * (1 - c), a * b * c * (1 - d)])
    check("never free", r["never"], a * b * c * d)
    check("free, no AP", judge({"kind": "free", "dc": 13, "ap": 0})["never"], 1)

    refused("never Down", {"kind": "drop", "health": 5, "turn": [sure(0)]})
    refused("Health and ticks", {"kind": "drop", "health": 5, "ticks": 3, "turn": [sure(1)]})
    refused("no Health", {"kind": "drop", "turn": [sure(1)]})
    refused("no roll", {"kind": "drop", "health": 5, "turn": []})
    refused("a linked roll to drop it", {"kind": "drop", "health": 5, "turn": [{**sure(1), "linked": True}]})
    refused("5 tries", {"kind": "linger", "dice": "1", "turns": 1, "tries": 5})
    refused("a Lingering with no dice", {"kind": "linger", "turns": 1, "tries": 1})

    # --- who goes first, against the rolls written out: every pair of totals.
    goes = lambda pcs, enemies: judge({"kind": "first", "pcs": pcs, "enemies": enemies})["pcs"]
    two = list(convolve(exploding_die(12), exploding_die(12)).items())
    for x, y in ((0, 0), (1, 0), (0, 1), (3, 1)):
        check(f"first, {x} against {y}", goes([x], [y]),
              fsum(p * q for v, p in two for w, q in two if (v + x, x) >= (w + y, y)))
    # A tie is the higher Modifier's, so the two answers add to 1; with equal ones it
    # is the PC's both times. Totals 2 to 22 without a 12 fall in 1, 2 ... 11 ... 1
    # ways: they tie in 891 of 144 x 144, and a 12 can only add to that.
    check("first, no tie", goes([2], [0]) + goes([0], [2]), 1)
    tie = 2 * goes([1], [1]) - 1
    check("first, the tie", [tie > 891 / 20736, tie < 891 / 20736 + (23 / 144) ** 2], [1, 1])
    # Four equal rolls and no ties would be 1/2 for the two PCs; a tie only helps.
    check("first, 2 and 2", 0.5 < goes([1, 1], [1, 1]) < 0.5 + tie, 1)
    check("first, sides", goes([1, 1, 2, 0], [1, 1, 0]), goes([0, 2, 1, 1], [0, 1, 1]))

    # --- a line-up. Each PC turn takes one enemy Down (10 of 10, sure).
    def lineup(pcs, first, enemies, **k):
        r = judge({"kind": "lineup", "pcs": pcs, "first": first, "enemies": enemies, **k})
        return r["turns"] + r["any"] + [r["damage"]]

    foe = lambda *rolls, health=10, damage=6, **k: {
        "health": health, "damage": damage, "turn": list(rolls), **k}
    ten = foe(sure(10))
    check("lineup, PC first", lineup(1, 1, [ten]), [0, 0, 0])
    check("lineup, enemy first", lineup(1, 0, [ten]), [1, 1, 6])
    check("lineup, half and half", lineup(1, 0.5, [ten]), [F(1, 2), F(1, 2), 3])
    # Two PCs, three enemies, so three places: PC E PC E - E. The enemies' places come
    # after 1, 2 and 2 PC turns. The first enemy is Down after 1, the second after 2
    # (it acts only from the first place), the third after 3 (before round 2's).
    check("places, PCs first", lineup(2, 1, [ten] * 3), [0, F(1, 3), 1, 0, F(1, 3), 1, 8])
    # "next": the first place goes to the second or the third; then the third.
    check("next, PCs first", lineup(2, 1, [ten] * 3, next=True), [0, F(1, 2), 1, 0, F(1, 2), 1, 9])
    # E PC E PC E -: after 0, 1, 2 PC turns, then 2 and 3. The third acts in round 1,
    # and in round 2 from the first place only.
    check("places, enemies first", lineup(2, 0, [ten] * 3),
          [F(1, 3), F(2, 3), F(4, 3), F(1, 3), F(2, 3), 1, 14])
    # "next": one of three, then the second or the third (1/3 + 1/2), then the third
    # if it hasn't; in round 2 the third again.
    check("next, enemies first", lineup(2, 0, [ten] * 3, next=True),
          [F(1, 3), F(5, 6), 2, F(1, 3), F(5, 6), 1, 19])
    # A squad in one place: both act, one goes Down, the other acts.
    rat = {"ticks": 1, "damage": 1, "squad": "a", "turn": [sure(1)]}
    for flip in (False, True):
        check("a squad first", lineup(1, 0, [rat] * 2, next=flip), [1, 2, 1, 1, 3])
        check("a squad second", lineup(1, 1, [rat] * 2, next=flip), [0, 1, 0, 1, 1])
        # 1 chance in 12 a PC turn: 12 turns, 11 when the PC is first (none with
        # 1/12). 11.5 x 6, and 3 more on a first turn: 3 x (11/12 + 1)/2.
        slow = foe(out(12), health=12, once=3)
        check("lineup, dice", lineup(1, 0.5, [slow], next=flip),
              [F(23, 2), F(23, 24), 69 + F(23, 8)])
    # The first roll drops the first enemy; the second is the second enemy's second,
    # 1 of its 5; the next turn drops it. Enemy places: after 0 and 1 PC turns, then
    # 1 and 2: the first acts from place 1, the second once, and again from place 1.
    pair = [foe(sure(5), sure(5), health=5), foe(sure(5), sure(1), health=5)]
    check("the roll at the same position", lineup(1, 0, pair),
          [F(1, 2), F(3, 2), F(1, 2), 1, 12])

    refused("no enemy", {"kind": "lineup", "pcs": 1, "first": 1, "enemies": []})
    refused("an enemy never killed", {"kind": "lineup", "pcs": 1, "first": 1,
                                      "enemies": [ten, foe(sure(0))]})
    refused("lists of two lengths", {"kind": "lineup", "pcs": 1, "first": 1,
                                     "enemies": [ten, pair[0]]})
    refused("a squad of 3", {"kind": "lineup", "pcs": 1, "first": 1, "enemies": [rat] * 3})
    refused("a chance over 1", {"kind": "lineup", "pcs": 1, "first": 2, "enemies": [ten]})
    refused("no PCs", {"kind": "first", "pcs": [], "enemies": [1]})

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
