#!/usr/bin/env python3
"""The second reader of the cards: the damage each one prints, from the book alone.

It checks another implementation, so it must stay independent of it. Its only
sources are the live card files (book/cards/basic-actions.json and
book/cards/stage0/*.json), book/rules-src/*.md and referee.py beside it. It never
reads a card's "foundry" or "ruler" data, and no code may be copied here from there.

    python3 bookcards.py < requests.json > answers.json
    python3 bookcards.py --list
    python3 bookcards.py --self-test

A request:  {"card", "npc", "version", "weapon", "mod", "arms", "power", "dc" or
"save", "boons", "banes", "escalation", "stacks", "profane"}, and "file" when two
live cards share a name. An answer: {"ap", "tiers", "later", "mean"} for a card
with Tiers, {"ap", "tiers": null, "damages"} for one without, {"error"} for
anything that can't be read with certainty.

Keys an answer has only when there is something to say:
  damages    on a card with Tiers: what its Effect lines deal besides the Tiers
  linked     other Actions this one makes (a Basic Attack...): their damage is theirs,
             less what this card takes off it, written after the name
  uncounted  damage the card writes under a condition (or for a price: Overcast,
             Overreach), in no number of the answer
  ownBoons   Boons the card gives its own roll, already in the mean
  vicious    the weapon's extra 1[D] on a Critical: in the mean, not in "crit"

Where the book is silent, the comment starts with "CHOICE".
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
sys.dont_write_bytecode = True   # leave no __pycache__ in the repository
import referee  # noqa: E402

BOOK = os.path.dirname(os.path.dirname(HERE))
CARDS = os.path.join(BOOK, "cards")
RULES = os.path.join(BOOK, "rules-src")
TIERS = ("t1", "t2", "t3", "crit")


class Unread(Exception):
    """The text, or the request, can't be read with certainty."""


def load(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


# ----------------------------------------------------------- the rules' tables

def subtype_codes():
    """{"Slash": "Sl", ...} from 01-roll.md, Damage Subtypes."""
    codes = dict(re.findall(r"\{\{dt:(\w+)\}\} \| \{\{dc:(\w\w)\}\}",
                            load(os.path.join(RULES, "01-roll.md"))))
    if set(codes.values()) != referee.SUBTYPES:
        raise Unread(f"01-roll.md's subtypes aren't the referee's: {codes}")
    return codes


CODES = subtype_codes()


def weapon_tables():
    """{name: {pool, sub, props, tiers: {t: (flat, die sides or 0)}}} from 15-gear.md."""
    out, inside = {}, False
    for line in load(os.path.join(RULES, "15-gear.md")).splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells == ["Name", "Group", "Properties", "Subtype", "Range", "Damage", "Rung"]:
            inside = True
            continue
        if not line.startswith("|"):
            inside = False
        if not inside or set(line) <= set("|- "):
            continue
        name, props, subs, damage = cells[0], cells[2], cells[3], cells[5]
        m = re.fullmatch(r"\[([VR])\] ([^/]+) / ([^/]+) / ([^/]+)", damage)
        if not m or name in out:
            raise Unread(f"15-gear.md: unreadable or repeated weapon row {line!r}")
        tiers = {}
        for tier, text in zip(TIERS, m.groups()[1:]):
            # Weapon Damage: "a flat number plus at most one small die", "A weapon's
            # die explodes, so it is written with !".
            d = re.fullmatch(r"(?:(\d+)(?: \+ 1d(\d+)!)?|1d(\d+)!)", text)
            if not d:
                raise Unread(f"15-gear.md: unreadable damage {text!r} of {name}")
            tiers[tier] = (int(d[1] or 0), int(d[2] or d[3] or 0))
        tiers["crit"] = tiers["t3"]
        out[name] = {
            "pool": m[1], "tiers": tiers,
            # Weapon Damage: with several subtypes, "the first is its default".
            "sub": CODES[subs.split(" / ")[0]],
            "props": {re.sub(r" \d.*", "", p) for p in props.split(", ")},
        }
    if len(out) < 20:
        raise Unread("15-gear.md: the weapon tables weren't found")
    return out


WEAPONS = weapon_tables()


# ------------------------------------------------------------------- the cards

CARD_KEYS = {
    "name", "category", "level", "flavor", "traits", "escalation", "frequency", "cost",
    "distance", "area", "target", "body", "blocks", "after", "overcast", "overreach", "ranks",
    "weapon", "mastery", "npc", "talent", "book", "ruler", "foundry", "_note",
    "versions", "vs", "rollLabel", "rules", "notes", "requirement", "requirements"}
PART_KEYS = {"heading", "traits", "distance", "area", "target", "body", "foundry",
             "ap", "tiers", "effects", "critical", "requirements", "ruler"}
TIER_LABELS = {"Tier 1": ["t1"], "Tier 2": ["t2"], "Tier 3": ["t3"], "Critical": ["crit"],
               "Tier 1 or 2": ["t1", "t2"], "Tier 2 or 3": ["t2", "t3"]}
# Labels whose text can't change what this card's own hit deals to a fresh target.
QUIET = {"Requirement", "Trigger", "Interrupt", "Setup"}
# The costs of the out-of-combat spells: a time in place of AP.
CASTING_TIMES = {"10 minutes · 0 Surge", "1 hour · 0 Surge"}
STATES = {"Bloodied", "Strained", "Bloodied/Strained"}


def plain(text):
    """The words as printed: links and bold taken off."""
    text = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]", r"\1", text)
    return text.replace("**", "").strip()


def lines_of(body):
    out = []
    for line in body:
        if set(line) != {"label", "text"}:
            raise Unread(f"a line with other fields than label and text: {line}")
        out.append((line["label"], plain(line["text"])))
    return out


def one_cost(text):
    """'2 AP', '1R', '2 AP · 1 Surge', '1 AP · X Surge' -> the AP; None when it isn't
    one cost."""
    m = re.fullmatch(r"(\d+)(?: AP|R)(?: · (?:\d+|X) Surge)?", text)
    return int(m[1]) if m else None


def versions_of(card):
    """[{label, ap, traits, lines}], every line in play order."""
    unknown = set(card) - CARD_KEYS
    if unknown:
        raise Unread(f"unknown card fields {sorted(unknown)}")
    extra = [(label, plain(card[key])) for key, label in
             (("requirement", "Requirement"), ("requirements", "Requirement"),
              ("rules", "Special")) if key in card]
    notes = [("Special", plain(card["notes"]))] if "notes" in card else []
    out = []

    if "versions" in card:                    # basic-actions.json
        for v in card["versions"]:
            if set(v) - PART_KEYS or "ap" not in v:
                raise Unread(f"unknown Version fields in {sorted(v)}")
            lines = list(extra)
            if "requirements" in v:
                lines.append(("Requirement", plain(v["requirements"])))
            tiers = v.get("tiers", [])
            if "vs" in card and tiers:
                lines.append(("Attack", plain(card["vs"])))
            lines += [(f"Tier {n}", plain(t)) for n, t in enumerate(tiers, 1)]
            if "critical" in v:
                lines.append(("Critical", plain(v["critical"])))
            if "effects" in v:
                # cards/README.md: with Tiers, the Effects cell is the "Tier 2 or 3" line.
                lines.append(("Tier 2 or 3" if tiers else "Effect", plain(v["effects"])))
            out.append({"label": f"{v['ap']} AP", "ap": v["ap"],
                        "traits": set(card.get("traits", [])), "lines": lines + notes})
        return out

    shared, after = lines_of(card.get("body", [])), lines_of(card.get("after", []))
    cost = card.get("cost")
    if "blocks" not in card:
        ap = None
        if cost is None or cost == "Passive":
            if not {lab for lab, _ in shared} & {"Passive"}:
                raise Unread(f"no cost and no Passive line: {cost!r}")
        elif cost in CASTING_TIMES:
            pass                              # cast out of combat: it has no AP
        else:
            ap = one_cost(cost)
            if ap is None:
                raise Unread(f"unreadable cost {cost!r}")
        return [{"label": cost or "Passive", "ap": ap,
                 "traits": set(card.get("traits", [])), "lines": extra + shared + after}]

    own = {}
    for block in card["blocks"]:
        if set(block) - PART_KEYS or not {"heading", "body"} <= set(block):
            raise Unread(f"unknown block fields in {sorted(block)}")
        heading, lines = block["heading"], lines_of(block["body"])
        ap = one_cost(heading)                # a Version; else a Mode, at the card's cost
        if ap is None:
            ap = one_cost(cost)
            if ap is None:
                raise Unread(f"the Mode {heading!r} has no single cost in {cost!r}")
        elif str(ap) not in re.findall(r"\d+", cost):
            raise Unread(f"the Version {heading!r} isn't in the cost {cost!r}")
        # 01-roll.md, Versions and Modes: "'As the 2 AP Version, with 1 more die on
        # every Tier' is the 2 AP Version's Tiers with the die added, plus its own
        # lines."
        if any(label == "" for label, _ in lines):
            if lines[0][0] != "" or [lab for lab, _ in lines].count("") != 1:
                raise Unread(f"a line with no label in the wrong place: {lines}")
            lines = derived(lines[0][1], own) + lines[1:]
        own[heading] = lines
        # Same place: "Lines written above the parts belong to all of them."
        out.append({"label": heading, "ap": ap, "lines": extra + shared + lines + after,
                    "traits": set(card.get("traits", [])) | set(block.get("traits", []))})
    return out


def derived(text, own):
    m = re.fullmatch(r"As the (\d+ AP) Version, (?:but|with|and) (.+)\.", text)
    if not m or m[1] not in own:
        raise Unread(f"unreadable Version line {text!r}")
    base, change = list(own[m[1]]), m[2]
    if change == "1 more Smite die on every Tier (on top of the 4)":
        out = []
        for label, words in base:
            if label in ("Tier 1", "Tier 2", "Tier 3"):
                if ";" in words or not words.endswith("."):
                    raise Unread(f"can't add a Smite die to {words!r}")
                words = words[:-1] + " + 1 more Smite die."
            out.append((label, words))
        return out
    m = re.fullmatch(r"(Tier \d) is ([^;]+?) and (Tier \d) is ([^;]+)", change)
    if m:
        new = {m[1]: m[2] + ".", m[3]: m[4] + "."}
        if len(new) != 2 or not set(new) <= {label for label, _ in base}:
            raise Unread(f"unreadable Version line {text!r}")
        for label, words in base:
            if label in new and ";" in words:
                # "Tier 2 is X" would leave it unclear whether the rider stays.
                raise Unread(f"{text!r} replaces a Tier that has a rider")
        return [(label, new.get(label, words)) for label, words in base]
    # "on every Tier" and a condition: a rider the 2 AP Version's Tiers don't have, no damage.
    if re.fullmatch(r"on every Tier the target is Vulnerable \d \(1 round\)", change):
        return base
    if DAMAGE.search(change) or "Tier" in change or ROLL.search(change):
        raise Unread(f"unreadable Version line {text!r}")
    return base


def live_cards():
    """[(file, card)] of every live card, in the order of the files."""
    files = [os.path.join(CARDS, "basic-actions.json")]
    folder = os.path.join(CARDS, "stage0")
    files += [os.path.join(folder, f) for f in sorted(os.listdir(folder))
              if f.endswith(".json")]
    return [(os.path.relpath(path, CARDS), card)
            for path in files for card in json.loads(load(path))["cards"]]


# ------------------------------------------------- the words that aren't damage

# Any of these left in a line that isn't understood is an error.
DAMAGE = re.compile(r"\d+d(?:\d|E)|\[(?:V|R|W|D|Mod)\]|damage|Lingering|\[HT|Hazardous|"
                    r"\bdice\b|\bdie\b", re.I)
ROLL = re.compile(r"\bBoons?\b|\bBanes?\b|Favored|Doomed")

# Exact words that name damage and deal none on the hit itself.
NOT_DEALT = [
    "the target's [Strike] Actions deal 3 less damage to each target (minimum 0)",
    "breaks if one Action deals 5+ damage",
    "an Action with no Tiers deals it to one creature its damage hits when you use it "
    "(if it hits no creature when used, the extra dice fizzle)",
    "on every Tier that deals damage",
    "reduces that Strike's Vigor damage to them by 8 + your Arms Modifier",
    "The target takes half of that damage, and",
    "The templar takes half of that damage (rounded up), and the ally takes the rest",
    "before the damage. After the damage, they are Slid 1",
    "You take half of that damage (rounded up); your Bound Ally takes the rest "
    "(Chapter 1, Halving and splitting damage). Your part is reduced by 3 (minimum 0). "
    "Each of you then applies your own Weakness and Guard to your part; your Resistance "
    "and Immunity don't reduce your part, your Bound Ally's do reduce theirs",
    "The Action targets you instead of them, whatever its Distance and Line of Effect, "
    "and its damage to you is reduced by 3 (minimum 0)",
    "when you or an ally would take damage from an enemy or a hazard while in the Area, "
    "you can reduce that damage by 3 (minimum 0)",
    "Reduce that Action's damage to the target by 5 (minimum 0)",
    "Reduce that damage by 8 (minimum 0)",
    # What the user gains when somebody else's damage lands.
    "once a round when they take Vigor damage, you gain Guard 3",
    "once a round when they take Vigor damage, you gain Guard 2",
    # Hazardous Terrain and Lingering that are only named.
    ", and while it is Hazardous Terrain, it is Difficult Terrain",
    "(not Hazardous Terrain or a Deadly Hazard)",
    "Hazardous Terrain that deals Fire damage from a spell or magical effect you can "
    "Counter (Water vs. Fire) has no effect in the Area's squares while this spell lasts",
    "End one ongoing spell or [Magical] effect you created, including Lingering or "
    "conditions from your spells",
    "the Minion takes no damage and triggers no Reactions",
    "the first time the target takes Fire damage while they have this Weakness",
    "This Strike's damage ignores Guard",
    "It breaks when one Action deals it 5 or more damage",
    "deals it the damage the creature takes",
    "takes half the Lingering at the end of the current turn (whoever's turn it is), "
    "then the Lingering ends",
    "The Lingering ends",
    "The first deals Blunt damage, the second Pierce",
]
# The same, but it is damage to somebody: named in "uncounted".
CONDITIONAL = [
    # The request's target has no Guard.
    "This Action deals 2 extra damage if the target has Guard",
    # A second creature's damage; the answer is for one creature.
    "The second creature takes half of the damage dealt to the target, before the target's Resistance, "
    "Weakness, Immunity and Guard (Chapter 1, Halving and splitting damage), then "
    "applies their own",
    # Shatter Spear: damage to the others, and to the target only if a wall is in the way.
    "On a Tier 2 or 3, shards burst into a Cone 2 from the target's square (any square "
    "they occupy if Large or bigger), straight or on a corner, whose first square is "
    "farther from you than the target: each other creature in the Cone takes [V] 1d4! Co "
    "(no roll)",
    "If a wall (Low or Full) or solid obstacle occupies the first square of the Cone, the "
    "shards rebound into the target for [V] 1d4! Co instead",
    # Crooked Step: on the target's later turns, and the target can choose to fall instead.
    "For 2 rounds, the first time on each of the target's turns they move with an Action, "
    "they choose one: they take [R] 1d10! Ps, or they fall Prone after their first square "
    "and the Action ends",
    # Flash Flood and Briar Snare: a Save inside an Effect. The answer has no Tiers for it.
    "After the water forms, each creature in the Area makes an Instinct Save against your "
    "Power DC: Tier 1, Prone; Tier 2, [V] 1d4! Co and Pushed 1 from the Burst's center; "
    "Tier 3, No effect",
    "the first time each creature tries to leave the Area in a turn-cycle using their own "
    "movement, Evade included (not Forced Movement or Reposition), they must make a Body "
    "Save against your Power DC: Tier 1, their movement ends in the square they are "
    "leaving and they take [V] 1d4! Pi; Tier 2, they take [V] 1d4! Pi; Tier 3, No effect",
]
# Special lines about this card's own roll that change nothing with the request's Boons.
NOT_A_BOON = ["You don't take the off-hand Bane on this Strike",
              "This Action isn't Doomed for being Engaged"]
OWN_BOON = "This Action has 1 Boon."
PROFANE_D8 = "Against a Profane creature, the damage dice are d8s."
LIGHT_ONLY = "You make this Strike with a Light weapon you hold."
# Hoarfrost. CHOICE: the target is fresh, on plain ground: the damage outside the parentheses.
PARENTHESES = ("Prone's Bane doesn't apply to this Action. If the target is Prone or "
               "Immobilized, or the ground they stand on is Difficult Terrain for them (not "
               "from Darkness, a creature's space or a condition), use the damage in "
               "parentheses.")
NO_MOD = " (without adding [Mod] to its damage)"      # Opportunity Attack's Basic Attack
SMITE_DICE = ("[R] 1d6! Ho for each Escalation you have, at most 4 dice. "
              "Against a Profane creature they are 1d8!s.")
HEAT_DICE = ("1d6! Fi for each Fireblood stack you have when you cast it, added to the damage "
             "of Tier 2 and Tier 3. Casting Heartfire doesn't spend your stacks. Stacks "
             "that Stoke releases into this casting are spent, so they give no heat dice.")


def must_be_quiet(text, where, uncounted):
    left = text
    for words in CONDITIONAL:
        if words in left:
            uncounted.append(f"{where}: {words}.")
            left = left.replace(words, " ")
    for words in NOT_DEALT:
        left = left.replace(words, " ")
    left = left.replace("Basic Attack against the target" + NO_MOD, " ")
    if DAMAGE.search(left):
        raise Unread(f"damage words not understood in {where}: {text!r}")


# ------------------------------------------------------------ reading a damage

SUBS = "|".join(sorted(referee.SUBTYPES))
SMITE, MORE_SMITE, HEAT = "your Smite dice", "1 more Smite die", "your heat dice"
TOKEN = re.compile(
    r"(?P<pool>\[[VR]\])|(?P<dE>\d+dE\b)|(?P<dice>\d+d\d+!?)|(?P<wd>\d+\[[WD]\])|"
    r"(?P<mod>\[Mod\])|(?P<smite>[Yy]our Smite dice)|(?P<more>1 more Smite die)|"
    rf"(?P<heat>your heat dice)|(?P<flat>\d+)|(?P<plus>\+)|(?P<sub>(?:{SUBS})\b)")


def tokens(text):
    # "[V] 1d8! + [Mod] Fi, plus your heat dice": the heat dice are Fi too (the "Heat dice" line)
    text = re.sub(rf" ({SUBS}), plus your heat dice", r" + your heat dice \1", text)
    out, at = [], 0
    while at < len(text):
        m = TOKEN.match(text, at)
        if not m:
            raise Unread(f"unreadable damage {text!r} at {text[at:]!r}")
        out.append((m.lastgroup, m[0]))
        at = m.end()
        if at < len(text):
            # Terms stand one space apart; anything glued on is another word.
            if text[at] != " " or at + 1 == len(text):
                raise Unread(f"unreadable damage {text!r} at {text[at:]!r}")
            at += 1
    return out


def groups(text):
    """[(pool, subtype or None, [terms])]; Smite dice carry their own pool."""
    out, group, want = [], None, "start"
    for kind, word in tokens(text):
        if kind == "plus":
            if want not in ("after", "closed"):
                raise Unread(f"a + in the wrong place in {text!r}")
            want = "term" if want == "after" else "start"
        elif kind == "pool":
            if want not in ("start", "term"):
                raise Unread(f"a pool in the wrong place in {text!r}")
            group = [word[1], None, []]
            out.append(group)
            want = "first"
        elif kind == "sub":
            if want != "after" or group is None:
                raise Unread(f"a subtype in the wrong place in {text!r}")
            group[1], group, want = word, None, "closed"
        elif kind in ("smite", "more"):
            if want not in ("start", "term"):
                raise Unread(f"Smite dice in the wrong place in {text!r}")
            out.append(["R", "Ho", [(kind, word)]])
            group, want = None, "closed"
        else:
            if want not in ("first", "term") or group is None:
                raise Unread(f"damage with no pool in {text!r}")
            group[2].append((kind, word))
            want = "after"
    if want not in ("after", "closed"):
        raise Unread(f"unfinished damage {text!r}")
    return out


def written(flat, dice):
    """'6 + 1d4!' from a flat number and {(sides, explodes): count}."""
    parts = [f"{n}d{sides}{'!' if bang else ''}" for (sides, bang), n in dice.items() if n]
    if not parts:
        return str(flat)
    if flat < 0:
        return " + ".join(parts) + f" - {-flat}"
    return " + ".join(([str(flat)] if flat else []) + parts)


class Reader:
    """One Version of one card, with one request's numbers."""

    def __init__(self, card, version, ask):
        self.card, self.v, self.ask = card, version, ask
        self.labels = {}
        for label, text in version["lines"]:
            self.labels.setdefault(label, []).append(text)
        self.own_boons, self.d8, self.light = 0, False, False
        self.used_weapon = None

    def need(self, key):
        if key not in self.ask:
            raise Unread(f"the card needs {key!r} in the request")
        return self.ask[key]

    def weapon(self):
        name = self.need("weapon")
        w, traits = WEAPONS[name], self.v["traits"]
        # 07-traits.md, Weapon: "A [Weapon] Action with the Melee or Ranged trait needs
        # a weapon with that property." 15-gear.md: "Projectile Actions need a
        # Projectile weapon."
        for trait in ("melee", "ranged", "projectile"):
            if trait in traits and trait.capitalize() not in w["props"]:
                raise Unread(f"a [{trait.capitalize()}] Action can't use the weapon {name!r}")
        # 15-gear.md, Weapons: "A Weapon Technique can only be used with the weapon it
        # belongs to".
        if self.card.get("weapon", name) != name:
            raise Unread(f"this Weapon Technique belongs to {self.card['weapon']!r}, not {name!r}")
        if self.light and "Light" not in w["props"]:
            raise Unread(f"{LIGHT_ONLY!r}: {name!r} isn't Light")
        self.used_weapon = w
        return w

    def fold(self, found):
        """[(pool, sub, flat, dice)] -> one row for each pool and subtype."""
        rows = {}
        for pool, sub, flat, dice in found:
            row = rows.setdefault((pool, sub), [0, {}])
            row[0] += flat
            for die, n in dice.items():
                row[1][die] = row[1].get(die, 0) + n
        return [{"pool": pool, "sub": sub, "dice": written(flat, dice)}
                for (pool, sub), (flat, dice) in rows.items()]

    def damage(self, text, tier=None):
        """[(pool, sub, flat, dice)] of a damage written in full."""
        out = []
        for pool, sub, terms in groups(text):
            if sub is None:
                # 01-roll.md, Modifier Damage: "A Tier of a [Weapon] Action that writes
                # no [W] deals its damage as the weapon's damage too, with the weapon's
                # pool and subtype."; Critical: a row with no subtype deals "one of the
                # damage types the Action deals".
                if "weapon" not in self.v["traits"]:
                    raise Unread(f"no subtype in {text!r}, and this isn't a [Weapon] Action")
                w = self.weapon()
                sub = w["sub"]
                if pool != w["pool"]:
                    raise Unread(f"{text!r} writes [{pool}], the weapon deals [{w['pool']}]")
            flat, dice = 0, {}

            def add(n, sides, bang):
                if n:
                    dice[(sides, bang)] = dice.get((sides, bang), 0) + n

            for kind, word in terms:
                if kind == "flat":
                    flat += int(word)
                elif kind == "dice":
                    n, sides, bang = re.fullmatch(r"(\d+)d(\d+)(!?)", word).groups()
                    add(int(n), int(sides), bool(bang))
                elif kind == "dE":
                    # 02-turns.md, Escalation Die: "a die with twice your Escalation's
                    # sides, at least a d4 ... It never explodes."
                    add(int(word[:-2]), max(4, 2 * self.need("escalation")), False)
                elif kind == "wd":
                    if tier is None:
                        raise Unread(f"{word} outside a Tier in {text!r}")
                    w = self.weapon()
                    if pool != w["pool"]:
                        raise Unread(f"{text!r} writes [{pool}], the weapon deals [{w['pool']}]")
                    # 15-gear.md, Weapon Damage: "2[W] is two instances: the flat number
                    # twice and two dice"; [D] is the "die on that Tier, without its flat
                    # number"; "A weapon whose Tier has no die adds nothing."
                    n = int(word[:-3])
                    base, sides = w["tiers"][tier]
                    flat += n * base if word.endswith("[W]") else 0
                    if sides:
                        add(n, sides, True)
                elif kind == "mod":
                    flat += self.need("mod")
                elif kind == "heat":
                    if self.labels.get("Heat dice") != [HEAT_DICE] or tier not in ("t2", "t3"):
                        raise Unread("the 'Heat dice' line isn't the one this reader knows")
                    add(self.stacks(), 6, True)
                elif kind in ("smite", "more"):
                    if self.labels.get("Smite dice") != [SMITE_DICE]:
                        raise Unread("the 'Smite dice' line isn't the one this reader knows")
                    n = 1 if kind == "more" else min(4, self.need("escalation"))
                    add(n, 8 if self.ask.get("profane") else 6, True)
                else:
                    raise Unread(f"unread term {word!r}")
            if self.d8 and self.ask.get("profane"):
                turned = {}
                for (_, bang), n in dice.items():
                    turned[(8, bang)] = turned.get((8, bang), 0) + n
                dice = turned
            out.append((pool, sub, flat, dice))
        return out

    def stacks(self):
        return self.need("stacks")

    def lingering_and_terrain(self, text):
        """(the damages, the words left): Lingering and Hazardous Terrain in a text."""
        found = []
        number = r"\d+(?:d\d+!?)?(?: \+ \d+(?:d\d+!?)?)*"

        def lingering(m):
            # 08-conditions.md, Lingering: "It is Vigor damage when the Attributes are
            # Bo/In and Resolve damage when they are Mi/Ap, unless the Lingering writes
            # its pool before the value".
            pool = m[1] or ("V" if m[4] == "Bo/In" else "R")
            found.extend(self.damage(f"[{pool}] {m[2]} {m[3]}"))
            return " "

        def terrain(m):
            found.extend(self.damage(f"[{m[1]}] {m[2]} {m[3]}"))
            return " "

        text = re.sub(rf"\bLingering (?:\[([VR])\] )?({number}) ({SUBS}) \((Bo/In|Mi/Ap)\)",
                      lingering, text)
        text = re.sub(r"(?:Hazardous Terrain (?:for every creature |for \d+ rounds ))?"
                      r"\[HT: [A-Z][A-Za-z, ]*\]: "
                      rf"\[([VR])\] ({number}) ({SUBS})(?=\.| \(|, and while it is "
                      r"Hazardous Terrain, it is Difficult Terrain\.)", terrain, text)
        # Flash Flood. CHOICE: given like any other Hazardous Terrain, whose damage also
        # waits for the creature to do what it names.
        text = re.sub(r"The water is Hazardous Terrain only for Prone creatures: it affects a "
                      r"creature that falls Prone in the Area or ends their turn Prone in the "
                      rf"Area: \[([VR])\] ({number}) ({SUBS})(?=\.)", terrain, text)
        return found, text

    def effect(self, text, uncounted):
        """The damages an Effect line writes."""
        whole = text
        found, text = self.lingering_and_terrain(text)
        number = r"\d+(?:d\d+!?)?(?: \+ \d+(?:d\d+!?)?)*"
        for frame in (rf"^()({number}) ({SUBS})(?=, and the target is )",
                      rf"(^The target takes )({number}) ({SUBS})(?= and is )",
                      rf"(, they take )({number}) ({SUBS})(?= after the Action resolves\.)"):
            pattern = frame.replace(rf"({number})", rf"\[([VR])\] ({number})")
            for m in re.finditer(pattern, text):
                found += self.damage(f"[{m[2]}] {m[3]} {m[4]}")
            text = re.sub(pattern, " ", text)
        m = re.search(r"deals (\[[VR]\] 1d\d+!? \w\w) more for each Fireblood stack you have, "
                      r"to one of its targets", text)
        if m:
            stacks = self.stacks()
            if stacks < 1:
                raise Unread("'You have at least 1 Fireblood stack.': the request has none")
            for pool, sub, flat, dice in self.damage(m[1]):
                found.append((pool, sub, flat, {die: n * stacks for die, n in dice.items()}))
            text = text.replace(m[0], " ")
        m = re.search(r"Hazardous Terrain for enemies \[HT: [A-Z][A-Za-z, ]*\]: \[([VR])\] damage "
                      r"equal to (\d+) \+ your Arms Modifier, of your weapon's subtype", text)
        if m:
            found.append((m[1], self.weapon()["sub"], int(m[2]) + self.need("arms"), {}))
            text = text.replace(m[0], " ")
        try:
            must_be_quiet(text, "an Effect", uncounted)
        except Unread:
            raise Unread(f"damage words not understood in the Effect {whole!r}") from None
        return found

    def tier(self, text, tier, uncounted):
        """(what the hit deals, what comes later) of one Tier's line."""
        text = text[:-1] if text.endswith(".") else text
        first, _, riders = text.partition("; ")
        now = []
        either = re.fullmatch(r"([^()]+) \(or ([^()]+)\)", first)
        if either:
            if PARENTHESES not in self.labels.get("Special", []):
                raise Unread(f"no line this reader knows says when to use {either[2]!r}")
            self.damage(either[2], tier)      # it must be readable too
            uncounted.append(f"{tier}: {either[2]} instead, when the Special line says so.")
            first = either[1]
        if re.match(r"\[[VR]\]|your Smite dice|\d", first, re.I):
            if first != "0":
                now = self.damage(first, tier)
        else:
            riders = text
        later, left = self.lingering_and_terrain(riders + ".")
        must_be_quiet(left, tier, uncounted)
        return now, later

    def linked(self, text):
        """The other Actions a line makes, by name."""
        names = re.findall(r"\bBasic [Aa]ttacks?\b", text)
        if "Basic Attack against the target" + NO_MOD in text:
            if len(names) != 1:
                raise Unread(f"which Basic Attack has no [Mod]? {text!r}")
            names = [names[0] + NO_MOD]
        if self.card.get("npc"):
            names += re.findall(r"\buses ([A-Z][a-z]+(?: [A-Z][a-z]+)*) against the target", text)
        return names

    def read(self):
        lines, traits = self.v["lines"], self.v["traits"]
        uncounted, linked, later_effects = [], [], []
        now = {t: [] for t in TIERS}
        later = {t: [] for t in TIERS}
        tier_lines = [(lab, text) for lab, text in lines if lab in TIER_LABELS]
        has_tiers = any(lab.startswith("Tier") for lab, _ in tier_lines)
        if tier_lines and not has_tiers:
            raise Unread("a Critical line with no Tiers")

        # First what changes the numbers of the Tiers.
        for label, text in lines:
            if label == "Special":
                self.d8 |= text == PROFANE_D8
                self.light |= text == LIGHT_ONLY
                self.own_boons += text == OWN_BOON

        seen = set()
        for label, text in tier_lines:
            for tier in TIER_LABELS[label]:
                a, b = self.tier(text, tier, uncounted)
                if (tier in seen) and not ("versions" in self.card and not a and not b):
                    raise Unread(f"{tier} is written twice")
                seen.add(tier)
                now[tier] += a
                later[tier] += b
                if tier == "crit":
                    linked += self.linked(text)
                m = re.match(r"As Tier (\d)", text)
                if m and (now[f"t{m[1]}"] or later[f"t{m[1]}"]):
                    raise Unread(f"unreadable Tier {text!r}")
                if m and any(said.startswith(f"t{m[1]}: ") for said in uncounted):
                    uncounted.append(f"{tier}: {text}")
        # 01-roll.md, The Tiers: "a Tier that isn't written does nothing."
        hits = any(now.values())

        rolled = False
        for label, text in lines:
            if label in TIER_LABELS or label in QUIET:
                continue
            if label in ("Attack", "Save"):
                rolled = True
            elif label == "Effect":
                later_effects += self.effect(text, uncounted)
                linked += self.linked(text)
                if hits and not rolled and ROLL.search(text):
                    raise Unread(f"an Effect before the roll changes it? {text!r}")
            elif label in STATES:
                # CHOICE: the target is fresh, neither Bloodied nor Strained.
                if DAMAGE.search(text):
                    uncounted.append(f"{label}: {text}")
            elif label in ("Passive", "Daily"):
                if DAMAGE.search(text) and not re.search(r"\d+d|\[[VRWD]\]", text):
                    continue                  # names damage, writes none
                if DAMAGE.search(text):
                    raise Unread(f"a Passive that adds damage to another Action has no use "
                                 f"of its own: {text!r}")
            elif text in (PROFANE_D8, OWN_BOON, LIGHT_ONLY, SMITE_DICE, HEAT_DICE, PARENTHESES):
                continue
            else:                             # Special, and the words a card defines
                if self.v["label"] != "Passive" or has_tiers:
                    must_be_quiet(text, label, uncounted)
                if hits:
                    left = text
                    for words in NOT_A_BOON:
                        left = left.replace(words, " ")
                    if ROLL.search(left):
                        raise Unread(f"does this change the card's own roll? {label}: {text!r}")
        for stretch in self.card.get("overcast", {}).get("stretches", []):
            if DAMAGE.search(plain(stretch["text"])):
                uncounted.append(f"+{stretch['surge']} Surge: {plain(stretch['text'])}")
        if "overreach" in self.card:
            # 10-magic.md, Overreach: "something more, for a price ... you choose to before
            # any roll". The plain price is the spell without it; the damage is the caster's.
            more = self.card["overreach"]
            if set(more) != {"cost", "text"} or \
                    not re.fullmatch(r"\[R\] \d+d\d+! Nonlethal", more["cost"]):
                raise Unread(f"unreadable Overreach {more!r}")
            uncounted.append(f"Overreach, for {more['cost']} to you: {plain(more['text'])}")

        answer = {"ap": self.v["ap"], "tiers": None}
        damages = self.fold(later_effects)
        vicious = None
        if has_tiers:
            is_save = "save" in traits
            if is_save != ("Save" in self.labels):
                raise Unread("the Save trait and the Save line don't agree")
            if is_save and "Critical" in self.labels:
                # 01-roll.md, Save Actions: "A [Save] Action has no Critical for you".
                raise Unread("a [Save] Action with a Critical row")
            if hits and not is_save:
                self.check_attack()
            answer["tiers"] = {t: self.fold(now[t]) for t in TIERS}
            answer["later"] = {t: self.fold(later[t]) for t in TIERS}
            if damages:
                answer["damages"] = damages
            w = self.used_weapon
            if hits and w and "Vicious" in w["props"] and {"strike", "weapon"} <= traits \
                    and not is_save:
                # 15-gear.md, Vicious: "On a Critical, a [Strike, Weapon] Action with a
                # Vicious weapon adds 1[D] to its damage".
                sides = w["tiers"]["t3"][1]
                if sides:
                    vicious = {"pool": w["pool"], "sub": w["sub"], "dice": f"1d{sides}!"}
        else:
            answer["damages"] = damages
        for key, value in (("linked", linked), ("uncounted", list(dict.fromkeys(uncounted))),
                           ("ownBoons", self.own_boons), ("vicious", vicious)):
            if value:
                answer[key] = value
        return answer

    def check_attack(self):
        texts = self.labels.get("Attack", [])
        if len(texts) != 1:
            raise Unread(f"{len(texts)} Attack lines on a card whose Tiers deal damage")
        if "versions" in self.card:           # basic-actions.json's shorter words
            ok = re.fullmatch(r"AD|WD|(?:Body|Mind|Appeal|Instinct)"
                              r"(?: or (?:Body|Mind|Appeal|Instinct) \(the one used to roll\))?",
                              texts[0])
        else:
            ok = re.fullmatch(r"(Arms|Power|Signature) vs\. (?:Armor Defense|Ward Defense|"
                              r"(?:Body|Mind|Appeal|Instinct) DC)", texts[0])
            if ok and "split" not in self.v["traits"] and ok[1].lower() not in self.v["traits"]:
                raise Unread(f"{texts[0]!r}, and the card has no [{ok[1]}] trait")
        if not ok:
            raise Unread(f"unreadable Attack line {texts[0]!r}")


# --------------------------------------------------------------- one request

FIELDS = {"card": str, "npc": str, "file": str, "version": int, "weapon": str, "mod": int,
          "arms": int, "power": int, "dc": int, "save": int, "boons": int, "banes": int,
          "escalation": int, "stacks": int, "profane": bool}


def check_request(ask):
    if not isinstance(ask, dict):
        raise Unread(f"a request must be an object, got {ask!r}")
    for key, value in ask.items():
        if key not in FIELDS:
            raise Unread(f"unknown field {key!r}")
        if type(value) is not FIELDS[key]:
            raise Unread(f"{key!r} must be a {FIELDS[key].__name__}, got {value!r}")
    if "card" not in ask:
        raise Unread("no 'card' in the request")
    if "dc" in ask and "save" in ask:
        raise Unread("both 'dc' and 'save': which one rolls?")
    # 02-turns.md, Escalation: 1 to 6. Fireblood: "You hold at most 3."
    for key, low, high in (("escalation", 1, 6), ("stacks", 0, 3),
                           ("boons", 0, None), ("banes", 0, None)):
        if key in ask and (ask[key] < low or (high is not None and ask[key] > high)):
            raise Unread(f"{key!r} is out of range: {ask[key]}")
    if "weapon" in ask and ask["weapon"] not in WEAPONS:
        raise Unread(f"no weapon {ask['weapon']!r} in 15-gear.md")


def find(cards, ask):
    named = [(f, c) for f, c in cards if c["name"] == ask["card"]
             and c.get("npc") == ask.get("npc") and ask.get("file", f) == f]
    if not named:
        raise Unread(f"no live card {ask['card']!r}"
                     + (f" of {ask['npc']!r}" if "npc" in ask else ""))
    if len(named) > 1:
        raise Unread(f"{len(named)} live cards are named {ask['card']!r}: "
                     f"{[f for f, _ in named]}; name one with 'file'")
    return named[0][1]


def uses_weapon(card, version):
    """It has the Weapon trait, or writes [W] or [D]."""
    return "weapon" in version["traits"] or any(
        re.search(r"\d\[[WD]\]", text) for label, text in version["lines"]
        if label in TIER_LABELS)


def mean(answer, ask, is_save):
    """The average raw damage of one use on one creature, by the referee."""
    tiers = {t: list(rows) for t, rows in answer["tiers"].items()}
    if "vicious" in answer:
        tiers["crit"].append(answer["vicious"])
    boons = ask.get("boons", 0) + answer.get("ownBoons", 0)
    side = {"boons": boons, "banes": ask.get("banes", 0)}
    if not any(tiers.values()):
        return 0.0
    if "mod" not in ask:
        raise Unread("the card needs 'mod' in the request")
    if is_save:
        if "save" not in ask:
            raise Unread("a [Save] Action needs 'save' in the request")
        # CHOICE: the request's Boons and Banes are the user's own (01-roll.md, Save
        # Actions, "Your side").
        roll = {"kind": "save", "mod": ask["mod"], "save": ask["save"], "own": side}
    else:
        if "dc" not in ask:
            raise Unread("the card's roll needs 'dc' in the request")
        roll = {"kind": "odds", "mod": ask["mod"], "dc": ask["dc"], **side}
    return referee.do_hit({"kind": "hit", "roll": roll, "tiers": tiers})["raw"]


def answer_one(cards, ask, with_mean=True):
    try:
        check_request(ask)
        card = find(cards, ask)
        versions = versions_of(card)
        index = ask.get("version", 0)
        if not 0 <= index < len(versions):
            raise Unread(f"the card has {len(versions)} Version(s), no number {index}")
        if "weapon" in ask and not any(uses_weapon(card, v) for v in versions):
            raise Unread("a weapon for a card that uses none")
        version = versions[index]
        answer = Reader(card, version, ask).read()
        if with_mean and answer["tiers"] is not None:
            answer["mean"] = mean(answer, ask, "save" in version["traits"])
        return answer
    except (Unread, referee.BadCase) as err:
        return {"error": str(err)}


def sample(card, version):
    """A request that fits a Version, for --list and the sweep."""
    ask = {"card": card["name"], "mod": 2, "arms": 2, "power": 2, "escalation": 1, "stacks": 1}
    ask["save" if "save" in version["traits"] else "dc"] = 1 if "save" in version["traits"] else 13
    if "npc" in card:
        ask["npc"] = card["npc"]
    if uses_weapon(card, version):
        ranged = version["traits"] & {"ranged", "projectile"}
        ask["weapon"] = card.get("weapon") or ("Hunting Bow" if ranged else "Dirk")
    return ask


def listing(cards):
    out = []
    for file, card in cards:
        row = {"card": card["name"], "npc": card.get("npc"), "file": file, "versions": [],
               "error": None}
        try:
            for n, v in enumerate(versions_of(card)):
                row["versions"].append({
                    "label": v["label"], "ap": v["ap"],
                    "tiers": any(label.startswith("Tier") for label, _ in v["lines"]),
                    "weapon": uses_weapon(card, v)})
                got = answer_one(cards, {**sample(card, v), "file": file, "version": n}, False)
                if "error" in got and row["error"] is None:
                    row["error"] = got["error"]
        except Unread as err:
            row["error"] = str(err)
        out.append(row)
    return out


# ------------------------------------------------------------------ self-test

def short(rows):
    return " / ".join(f"{r['pool']} {r['dice']} {r['sub']}" for r in rows) or "-"


# Written by hand from reading each card: (request, [t1, t2, t3, crit]). Modifier 2.
BY_HAND = [
    ("Basic Attack|weapon=Longsword", ["V 1d4! Sl", "V 8 + 1d4! Sl", "V 11 + 2d6! Sl", "V 1d10! Sl"]),
    ("Basic Attack|weapon=Fists", ["V 1d4! Bl", "V 4 Bl", "V 2 + 2d4! Bl", "V 1d10! Bl"]),
    ("Trip|version=0", ["-", "-", "V 1d6! Bl", "V 1d6! Bl"]),
    ("Trip|version=1", ["-", "V 1d6! Bl", "V 2d6! Bl", "V 1d6! Bl"]),
    ("Grab|version=1", ["-", "-", "V 1d8! Bl", "-"]),
    ("Darting Blade|weapon=Dirk", ["V 2 Pi", "V 4 + 1d4! Pi", "V 6 + 1d4! Pi", "-"]),
    ("Harrying Shot", ["R 1d4! Ps", "V 1d4! Pi / R 1d4! Ps", "V 1d6! Pi / R 1d4! Ps",
                       "V 1d4! Pi / R 1d4! Ps"]),
    ("Quick Shots|weapon=Hunting Bow", ["V 2 + 1d6! Pi", "V 4 + 2d4! Pi", "V 8 + 3d4! Pi", "-"]),
    ("Quick Shots|version=1|weapon=Hunting Bow",
     ["V 2 + 1d6! Pi", "V 5 + 3d4! Pi", "V 10 + 4d4! Pi", "-"]),
    ("Snap Shot|weapon=Recurve Bow", ["V 2 Pi", "V 1 + 1d4! Pi", "V 3 + 1d6! Pi", "-"]),
    ("Volley|weapon=Recurve Bow", ["V 2 Pi", "V 4 + 2d4! Pi", "V 5 + 3d6! Pi", "-"]),
    ("Smite|weapon=Longsword|escalation=3",
     ["R 3d6! Ho", "V 8 + 1d4! Sl / R 3d6! Ho", "V 11 + 1d6! Sl / R 4d6! Ho", "-"]),
    ("Smite|version=1|weapon=Longsword|escalation=6|profane",
     ["R 5d8! Ho", "V 8 + 1d4! Sl / R 5d8! Ho", "V 11 + 1d6! Sl / R 6d8! Ho", "-"]),
    ("Drawing Light", ["R 2 Ho", "R 2 + 1d4! Ho", "R 2 + 2d4! Ho", "R 2d4! Ho"]),
    ("Binding Light|version=1|weapon=Arming Sword",
     ["R 3 Ho", "V 5 + 1d4! Sl / R 3 Ho", "V 6 + 1d6! Sl / R 2 + 1d4! Ho", "-"]),
    ("Word of Radiance|save", ["R 3d6 Ho", "R 2d6 Ho", "R 1d6 Ho", "-"]),
    ("Word of Radiance|save|profane", ["R 3d8 Ho", "R 2d8 Ho", "R 1d8 Ho", "-"]),
    ("Seizing Cut|weapon=Arming Sword", ["-", "V 5 + 1d4! Sl", "V 6 + 1d6! Sl", "-"]),
    ("Hacking Draw|weapon=Kukri", ["V 1d4! Sl", "V 2 + 2d4! Sl", "V 5 + 3d6! Sl", "-"]),
    ("Raven's Beak|weapon=Mattock", ["V 2 + 1d4! Pi", "V 6 + 2d6! Pi", "V 11 + 4d6! Pi", "-"]),
    ("Get Under Its Skin|version=1|weapon=Buckler",
     ["R 1d4! Ps", "V 2 + 1d4! Bl / R 1d4! Ps", "V 3 + 1d4! Bl / R 2d4! Ps", "-"]),
    ("Cheap Distraction|weapon=Dirk", ["V 2 + 1d4! Pi", "V 4 + 2d4! Pi", "V 10 + 2d4! Pi", "-"]),
    ("Elemental Blast (Earth)", ["V 2 Bl", "V 3 + 1d4! Bl", "V 5 + 1d6! Bl", "V 1d8! Bl"]),
    ("Heat Haze|version=1|save", ["V 1d12! + 1d4! Fi", "V 1d8! + 1d4! Fi", "V 1d6! Fi", "-"]),
    ("Fault Line|version=1|save", ["V 1d8! Bl", "V 1d6! Bl", "V 1d4! Bl", "-"]),
    ("Heartfire|stacks=2", ["V 2 + 1d6! Fi", "V 2 + 1d8! + 2d6! Fi", "V 2 + 2d8! + 2d6! Fi", "-"]),
    ("Blood Bloom|save", ["V 2 + 2d4! Fi", "V 2 + 1d4! Fi", "V 2 Fi", "-"]),
    ("Fire Bolt", ["V 1d4! Fi", "V 1d8! Fi", "V 1d12! Fi", "V 1d10! Fi"]),
    ("Mind Needle", ["R 1d4! Ps", "R 1 + 1d4! Ps", "R 5 + 1d4! Ps", "-"]),
    ("Frays of Sleep|save", ["R 2 + 2d4! Ps", "R 2 + 1d4! Ps", "R 1d4! Ps", "-"]),
    ("Vicious Swing|weapon=Greataxe", ["V 2 Sl", "V 6 + 2d6! Sl", "V 12 + 4d8! Sl", "-"]),
    ("Rime Strike|weapon=Longsword", ["-", "V 8 + 1d4! Co", "V 11 + 1d6! Co", "-"]),
    ("Rime Strike|version=1", ["-", "V 1d8! + 1d4! Co", "V 2d8! + 1d4! Co", "-"]),
    ("Ricochet|weapon=Hunting Bow", ["-", "V 3 + 1d4! Pi", "V 4 + 1d4! Pi", "-"]),
    ("Hamstringing Axe|npc=Orc Warrior", ["-", "V 1 + 1d10! Sl", "V 7 + 1d12! Sl", "V 1d10! Sl"]),
    ("Dying Flare|npc=Grave Wisp|save", ["R 1d10 Co", "R 1d10 Co", "-", "-"]),
    ("Crack the Ground|npc=Ogre Chieftain|save", ["V 17 + 2d12 Bl", "V 9 + 1d12 Bl", "-", "-"]),
    ("Brand of Dread|npc=Ash Templar", ["-", "R 3 + 1d6! Sl", "R 10 + 1d6! Sl", "R 1d10! Sl"]),
    ("Hoarfrost", ["V 1d4! Co", "V 1d8! Co", "V 1d8! + 1d4! Co", "V 1d8! Co"]),
    ("Shatter Spear", ["V 1d4! Co", "V 2 + 1d8! Co", "V 3 + 1d12! Co", "V 1d8! Co"]),
    ("Arc Lightning", ["V 1d4! El", "V 2 + 1d6! El", "V 2 + 1d10! El", "V 1d6! El"]),
    ("Grave Toll|save", ["V 5 + 1d6! Un", "V 3 + 1d4! Un", "V 3 Un", "-"]),
    ("False Omen|save", ["R 3d4! Ps", "R 2d4! Ps", "R 1d4! Ps", "-"]),
    ("Crooked Step|save", ["-", "-", "-", "-"]),
    ("Hollow Siphon|save", ["-", "-", "-", "-"]),
    ("Mirror Flicker|save", ["-", "-", "-", "-"]),
    ("Howl|npc=Wolf", ["-", "R 1d10 Ps", "R 2d6 Ps", "R 1d10! Ps"]),
]
# (request, where in the answer, what it says)
OTHER_HAND = [
    ("Rebuke", "damages", "R 2 + 1d6! Ho"),
    ("Backhand|npc=Ogre Chieftain", "damages", "V 1d6 Bl"),
    ("Kindling|npc=Ash Acolyte", "damages", "V 2 Fi"),
    ("Burning Ground|version=1", "damages", "V 2 + 1d6! Fi"),
    ("Flash Flood", "damages", "V 1d6! Co"),
    ("Briar Snare", "damages", "-"),
    ("Opportunity Attack", "damages", "-"),
    ("Cinder Stride", "damages", "V 2 Fi"),
    ("Heat Shimmer", "damages", "V 2 Fi"),
    ("Stoke|stacks=3", "damages", "V 3d8! Fi"),
    ("Covering Fire|weapon=Hunting Bow|arms=1", "damages", "V 3 Pi"),
    ("Lay On Hands", "damages", "-"),
    ("Pyre Burst|npc=Ash Templar|save", "damages", "V 2 Fi"),
    ("Heat Haze|version=1|save", "damages", "V 1d4! Fi"),
    ("Barbed Javelin|npc=Orc Warrior", "later.t3", "V 1d10 Pi"),
    ("Pitch Pot|npc=Pyre Guard", "later.t3", "V 1d4 Fi"),
    ("Wounding Shot|weapon=Hunting Bow", "later.t2", "V 2 Pi"),
    ("Wounding Shot|weapon=Hunting Bow", "later.t3", "V 3 Pi"),
    ("Elemental Blast (Fire)", "later.crit", "V 2 Fi"),
    ("Anoint in Ash|npc=Ash Acolyte|save", "later.t1", "V 1d4 Fi"),
    ("Frays of Sleep|save", "later.t1", "-"),
]
AVERAGES = [
    ("Barbed Javelin|npc=Orc Warrior", 5.32), ("Pitch Pot|npc=Pyre Guard", 5.94),
    ("Heartfire|stacks=1", 10.95), ("Heartfire|stacks=2", 13.84), ("Heartfire|stacks=3", 16.73),
    ("Frays of Sleep|save=2", 5.30), ("Word of Radiance|save=0", 7.79),
    ("Word of Radiance|save=1", 7.40), ("Word of Radiance|save=2", 7.04),
    # Counted over the 144 pairs, apart from the referee.
    ("Hoarfrost", 5.47), ("Shatter Spear", 6.91), ("Grave Toll|save", 6.34),
]


def spelled(text):
    """'Smite|version=1|profane' -> a request."""
    name, *rest = text.split("|")
    ask = {"card": name, "mod": 2}
    for item in rest:
        key, _, value = item.partition("=")
        if key == "profane":
            ask[key] = True
        elif key == "save":
            ask[key] = int(value or 1)
        else:
            ask[key] = value if FIELDS[key] is str else int(value)
    if "save" not in ask:
        ask["dc"] = 13
    return ask


def self_test():
    cards, done, bad = live_cards(), 0, []

    def check(what, got, want):
        nonlocal done
        done += 1
        if got != want:
            bad.append(f"{what}\n   got  {got}\n   want {want}")

    for text, want in BY_HAND:
        got = answer_one(cards, spelled(text), False)
        check(text, [short(got["tiers"][t]) for t in TIERS] if got.get("tiers") else got, want)
    for text, where, want in OTHER_HAND:
        got = answer_one(cards, spelled(text), False)
        value = got
        for key in where.split("."):
            value = value.get(key) if isinstance(value, dict) else None
        check(f"{text} {where}", short(value) if isinstance(value, list) else got, want)
    for text, want in AVERAGES:
        got = answer_one(cards, spelled(text))
        check(f"average of {text}", round(got["mean"], 2) if "mean" in got else got, want)

    # The card's own Boon counts, as the same Boon in the request would.
    opening = answer_one(cards, spelled("Take the Opening|weapon=Dirk"))
    snap = answer_one(cards, spelled("Snap Shot|weapon=Hunting Bow|boons=1"))
    check("Take the Opening has 1 Boon", opening.get("ownBoons"), 1)
    check("its Tiers with a Dirk", [short(opening["tiers"][t]) for t in TIERS],
          ["V 2 Pi", "V 2 + 1d4! Pi", "V 6 + 1d4! Pi", "-"])
    # A Dirk deals 1 and 2 more than a Hunting Bow on Tiers 2 and 3.
    odds = referee.show_chances(referee.chances("normal", 10))
    check("the Boon is in its average", round(opening["mean"] - snap["mean"], 9),
          round(odds["t2"] + 2 * odds["t3"], 9))
    beak = answer_one(cards, spelled("Raven's Beak|weapon=Mattock"))
    check("the Mattock is Vicious", beak.get("vicious"), {"pool": "V", "sub": "Pi", "dice": "1d6!"})

    pair = answer_one(cards, spelled("Hammer Then Beak|weapon=Nadziak"))
    check("Hammer Then Beak is two Basic Attacks", (pair.get("damages"), pair.get("linked")),
          ([], ["Basic Attacks"]))

    # Damage under a condition: said, never counted.
    for text, count in (("Hoarfrost", 5), ("Shatter Spear", 3), ("Crooked Step|save", 2),
                        ("Flash Flood", 1), ("Briar Snare", 2), ("Grave Toll|save", 1),
                        ("Arc Lightning", 1), ("False Omen|save", 1)):
        check(f"uncounted of {text}",
              len(answer_one(cards, spelled(text)).get("uncounted", [])), count)
    check("Opportunity Attack is a Basic Attack without [Mod]",
          answer_one(cards, spelled("Opportunity Attack")).get("linked"),
          ["Basic Attack" + NO_MOD])

    # What must be refused.
    for text in ("No Such Card", "Barbed Javelin", "Smite|weapon=Longsword", "Basic Attack",
                 "Basic Attack|weapon=Sword", "Fire Bolt|weapon=Dirk", "Fire Bolt|version=1",
                 "Quick Shots|weapon=Longsword", "Seizing Cut|weapon=Longsword", "Heartfire",
                 "Darting Blade|weapon=Longsword", "Fire Bolt|save=1", "Stoke|stacks=0",
                 "Climb", "Feed on Misery"):
        check(f"refused: {text}", "error" in answer_one(cards, spelled(text)), True)
    check("refused: an unknown field", "error" in answer_one(cards, {"card": "Shove", "x": 1}), True)

    # An edited card is an error, never another number in silence.
    def edited(name, old, new, **more):
        copy = json.loads(json.dumps([c for _, c in cards if c["name"] == name][0]))
        raw = json.dumps(copy, ensure_ascii=False)
        copy = json.loads(raw.replace(old, new))
        if json.dumps(copy, ensure_ascii=False) == raw:
            return "nothing changed"
        ask = {**sample(copy, versions_of(json.loads(raw))[0]), **more}
        got = answer_one([("x", copy)], ask, False)
        return "error" if "error" in got else got
    for name, old, new, more in (
            ("Fire Bolt", "[V] 1d8! Fi.", "1d8! Fi.", {}),
            ("Fire Bolt", "[V] 1d8! Fi.", "[V] 1d8!.", {}),
            ("Fire Bolt", "[V] 1d8! Fi.", "[V] 1d8! Fir.", {}),
            ("Fire Bolt", "[V] 1d8! Fi.", "[V] 1d8! + Fi.", {}),
            ("Fire Bolt", "[V] 1d8! Fi.", "[V] 1d8! Fi and 1d4 Fi.", {}),
            ("Fire Bolt", "[V] 1d8! Fi.", "[V] 1d8! Fi; 1d4 damage more.", {}),
            ("Smite", "at most 4 dice", "at most 5 dice", {}),
            ("Smite", "with 1 more Smite die", "with 2 more Smite dice", {"version": 1}),
            ("Quick Shots", "but Tier 2 is", "but on Tier 2", {"version": 1}),
            ("Word of Radiance", "are d8s", "are d10s", {}),
            ("Heartfire", "1d6! Fi for each", "1d8! Fi for each", {}),
            ("Take the Opening", "has 1 Boon", "has 2 Boons", {}),
            ("Rebuke", "Ho, and the target", "Ho to everyone, and the target", {}),
            ("Mind Needle", "Power vs. Ward Defense", "Power vs. Luck", {}),
            ("Hoarfrost", "(or [V] 1d10! Co).", "(or [V] 1d10!).", {}),
            ("Hoarfrost", "(or [V] 1d10! Co).", "(and [V] 1d10! Co).", {}),
            ("Hoarfrost", "If the target is Prone or", "If the target is Dazed or", {}),
            ("Shatter Spear", "each other creature", "each creature", {}),
            ("Crooked Step", "they choose one: they take", "they take", {}),
            ("Flash Flood", "only for Prone creatures", "for every creature", {}),
            ("Burning Ground", "it is Difficult Terrain", "it deals 2 more", {"version": 1}),
            ("Mirror Flicker", "(not Hazardous Terrain", "(even Hazardous Terrain", {}),
            ("Hollow Siphon", "you gain Guard 3", "they take 3 more", {}),
            ("Frays of Sleep", "3 less damage", "3 more damage", {}),
            ("Grave Toll", '"cost": "[R] 1d6! Nonlethal"', '"cost": "[R] 1d6!"', {}),
            ("Searing-Etch", "10 minutes · 0 Surge", "10 minutes", {}),
            ("Mind Needle", '"label": "Tier 2"', '"label": "Tier 22"', {})):
        check(f"edited {name}: {old!r} -> {new!r}", edited(name, old, new, **more), "error")

    for line in bad:
        print("FAIL " + line)
    print(f"self-test: {done - len(bad)} of {done} passed")
    return 1 if bad else 0


def main():
    if sys.argv[1:] == ["--self-test"]:
        return self_test()
    if sys.argv[1:] == ["--list"]:
        json.dump(listing(live_cards()), sys.stdout, ensure_ascii=False, indent=1)
        print()
        return 0
    if sys.argv[1:]:
        print(f"bookcards: unknown argument {sys.argv[1:]}", file=sys.stderr)
        return 2
    try:
        asks = json.load(sys.stdin)
    except ValueError as err:
        print(f"bookcards: stdin isn't JSON: {err}", file=sys.stderr)
        return 2
    if not isinstance(asks, list):
        print("bookcards: stdin must hold a JSON list of requests", file=sys.stderr)
        return 2
    cards = live_cards()
    json.dump([answer_one(cards, ask) for ask in asks], sys.stdout, ensure_ascii=False)
    print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
