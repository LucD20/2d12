"""The cards (book/cards/*.json), for the book builder: load them and give each one in the card Structure that build_rules.py card() draws.

A chapter writes `@@CARD:Name@@` where the card goes. Two sources feed the book (the format: book/cards/README.md):
- the old files (book/cards/*.json), read by the book, Foundry and the ruler; `structure()` adapts an old card to the Structure without changing a word;
- the set-aside files (book/cards/set-aside/*.json), read only for the checks (a name written twice, cards/set-aside.txt);
- the Structure files (book/cards/stage0/*.json, `"structure": 2`), read ONLY by the book: a card there takes the place of the old card of the same name.
No dependency beyond the standard library.
"""
import json, os, glob, re

CARDS_DIR = 'cards'   # beside rules-src/, from the folder build_rules.py runs in
NEW_DIR = 'stage0'    # inside CARDS_DIR: the cards already written in the Structure

SET_ASIDE_DIR = 'set-aside'   # inside CARDS_DIR: the cards set aside (the placeholder weapons' Techniques, the set-aside Talents, Opportunity Attack)

def load(cards_dir=CARDS_DIR, set_aside=False):
    """Every card of every file, in file order; each card knows its file. Raises on a duplicate name or a card with no name, the set-aside
    files' names included. The set-aside cards (set-aside/*.json, the cleanup audit, 2026-11-26) are returned only with set_aside=True:
    the book reads them only for its checks (rules_tools.report_cards)."""
    out, names = [], {}
    files = [(os.path.basename(f), f, False) for f in glob.glob(os.path.join(cards_dir, '*.json'))]
    files += [(os.path.basename(f), f, True) for f in glob.glob(os.path.join(cards_dir, SET_ASIDE_DIR, '*.json'))]
    for base, f, aside in sorted(files):
        data = json.load(open(f, encoding='utf8'))
        label = (SET_ASIDE_DIR + '/' if aside else '') + base
        for c in data.get('cards', []):
            if not c.get('name'): raise SystemExit(f'{f}: a card has no name')
            if c['name'] in names: raise SystemExit(f'{f}: the card "{c["name"]}" is also in {names[c["name"]]}')
            names[c['name']] = f
            c['_file'] = label
            if set_aside or not aside: out.append(c)
    return out

def load_set_aside(cards_dir=CARDS_DIR):
    """Only the set-aside cards (set-aside/*.json), for the checks."""
    return [c for c in load(cards_dir, set_aside=True) if c['_file'].startswith(SET_ASIDE_DIR + '/')]

def load_book(cards_dir=CARDS_DIR):
    """The cards the BOOK shows: the old files' cards in file order, each replaced by the Structure card of the same name when stage0/ has one,
    then the Structure cards with a new name. (load() alone is what Foundry and the ruler see, through load.mjs.)"""
    new = {}
    for f in sorted(glob.glob(os.path.join(cards_dir, NEW_DIR, '*.json'))):
        data = json.load(open(f, encoding='utf8'))
        if data.get('structure') != 2: raise SystemExit(f'{f}: not a Structure file ("structure": 2)')
        for c in data.get('cards', []):
            if not c.get('name'): raise SystemExit(f'{f}: a card has no name')
            if c['name'] in new: raise SystemExit(f'{f}: the card "{c["name"]}" is also in {new[c["name"]]["_file"]}')
            c['structure'] = 2; c['_file'] = NEW_DIR + '/' + os.path.basename(f)
            new[c['name']] = c
    # v0.0.793: a stage0 card the book doesn't show (book: false) whose name is an old card's of another category (the Climb Feature, a Creature
    # Feature, beside the Climb Basic Action) doesn't take that card's place: it is Foundry's only (load()), and the book keeps the old card.
    old = load(cards_dir)
    for c in old:
        n = new.get(c['name'])
        if n is not None and n.get('book') is False and n.get('category') and c.get('category') and n['category'] != c['category']: new.pop(c['name'])
    out = [new.pop(c['name'], None) or c for c in old]
    return out + list(new.values())

def by_name(cards): return {c['name']: c for c in cards}

reaction = lambda c: bool(c.get('interrupt') or c.get('trigger'))
cap = lambda s: s[0].upper() + s[1:]
ATTRS = ('body', 'instinct', 'mind', 'appeal')   # the Attribute Roll traits
# What a card rolls, as Foundry's rollSource picks it (cardmodel.mjs): Signature, then Arms (a card written [Weapon] alone still rolls Arms), then Power,
# then its Attribute traits; the Weapon trait only needs a weapon since 2026-11-28, so the roll line never says "Weapon vs."
def _roll_word(traits):
    if 'signature' in traits: return 'Signature'
    if 'arms' in traits or ('weapon' in traits and 'power' not in traits): return 'Arms'
    if 'power' in traits: return 'Power'
    return ' or '.join(cap(t) for t in traits if t in ATTRS)
DEFENSE = {'AD': 'Armor Defense', 'WD': 'Ward Defense'}
# The traits Shot and Gun were renamed Projectile and Firearm (Lucas, 2026-11-16): one name for the trait and the weapon property, as Melee and Ranged.
# The card files' keys are projectile and firearm since Foundry v0.0.594; the old cards' text still says Shot / Gun inside [brackets]: the book prints the new names.
import re as _re
def _rename_text(t):
    return _re.sub(r'\[([^\[\]]*)\]', lambda m: '[' + _re.sub(r'\bShot\b', 'Projectile', _re.sub(r'\bGun\b', 'Firearm', m.group(1))) + ']' if not m.group(0).startswith('[[') else m.group(0), t) if isinstance(t, str) else t
def _rename(s):
    for part in [s] + s['blocks']:
        for l in part.get('body', []): l['text'] = _rename_text(l['text'])
    for l in s['after']: l['text'] = _rename_text(l['text'])
    return s

def or_list(xs):
    xs = [str(x) for x in xs]
    return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' or ' + xs[-1]

def version_cost(c, v): return v.get('cost') or '%d%s' % (v['ap'], 'R' if reaction(c) else ' AP')

def cost_text(c):
    """The bar's cost: "2 AP", "1 or 2 AP", "1, 2 or 3 AP", "1R"; "Passive" for a card with no cost and no Versions (not a placeholder)."""
    if c.get('structure') == 2: return c.get('cost', '')
    aps = sorted({v['ap'] for v in c.get('versions', [])})
    if any(v.get('cost') for v in c.get('versions', [])):   # A Cost in an Effect (Chapter 2): a Version's own cost, "1 AP or 2 AP · 3 Fury"
        return ' or '.join(dict.fromkeys(version_cost(c, v) for v in c['versions']))
    if aps: return or_list(aps) + ('R' if reaction(c) else ' AP') + ''.join(' · ' + x.strip() for x in c.get('cost', '').split('·')[1:])
    if c.get('cost'): return c['cost']   # a costed card with no table (Opportunity Attack: 1R and prose)
    return 'Passive' if c.get('text') and not c.get('placeholder') else ''

def _line(label, text): return {'label': label, 'text': text}

def _version_lines(c, v):
    """An old Version's lines: the Tiers, the Critical, then the old Effects cell under the label that says when it happened."""
    T = v.get('tiers', [])
    pre = [_line('Requirement', v['requirements'])] if v.get('requirements') else []   # a Version's own Requirement (the audit B2-015, Crawl's 2 AP)
    if v.get('orTiers') == '23' and len(T) == 3 and T[1] == T[2]: L = [_line('Tier 1', T[0]), _line('Tier 2 or 3', T[1])]   # Feint (2026-11-22)
    else: L = [_line('Tier %d' % (k + 1), t) for k, t in enumerate(T)]
    if v.get('critical'): L.append(_line('Critical', v['critical']))
    if v.get('effects'):
        # general Effects happened on a Tier 2 or 3; on a Save Action the Tiers are the target's result, so on its Tier 1 or 2 (Chapter 1, Save Actions)
        label = 'Effect' if not v.get('tiers') else 'Tier 1 or 2' if 'save' in c.get('traits', []) else 'Tier 2 or 3'
        L.append(_line(label, v['effects']))
    return pre + L

def overcast_text(o):
    """A spell's Overcast line, written from its data ({ school: [carry, echo, safe], stretches: [{ surge, each, text, tiers, gives }] }): "Carry, Echo. **+1 Surge:** ..."."""
    head = [', '.join(cap(k) for k in o['school']) + '.'] if o.get('school') else []
    return ' '.join(head + ['**+%s Surge%s:** %s' % (x['surge'], ' each' if x.get('each') else '', x['text']) for x in o.get('stretches', [])])

def overreach_text(o):
    """A spell's Overreach line, written from its data ({ cost, text }): "**[R] 1d6! Nonlethal:** ..."."""
    return '**%s:** %s' % (o['cost'], o['text'])

def structure(c):
    """The card in the Structure (card-structure.md, "THE STRUCTURE, WHOLE"): name, escalation, frequency, cost, flavor, traits, distance, area,
    target, body ([{label, text}], in play order), blocks ([{heading, traits, distance, target, body}]). A Structure card is returned as it is
    written; an old card is adapted: its words don't change, only where they sit and the label above them."""
    s = {k: c.get(k) for k in ('name', 'ranks', 'escalation', 'frequency', 'flavor', 'distance', 'area', 'target')}   # ranks: a spell's minimum ranks (2026-12-01, the Sorcerer), on the bar
    s.update(traits=c.get('traits', []), cost=cost_text(c), body=[], blocks=[], after=[])
    s['passive'] = s['cost'] == 'Passive'
    if c.get('structure') == 2:
        s.update(body=c.get('body', []), blocks=c.get('blocks', []), after=c.get('after', []))   # after (2026-12-02): the lines below the blocks (Burning Ground's Special)
        if c.get('overreach'):
            k = 'after' if s['blocks'] or s['after'] else 'body'
            s[k] = s[k] + [_line('Overreach', overreach_text(c['overreach']))]
        if c.get('overcast'):   # its line is the card's last one
            k = 'after' if s['blocks'] or s['after'] else 'body'
            s[k] = s[k] + [_line('Overcast', overcast_text(c['overcast']))]
        return s
    B = s['body']
    for key, label in (('requirements', 'Requirement'), ('prerequisites', 'Prerequisite'), ('interrupt', 'Interrupt'), ('trigger', 'Trigger'), ('setup', 'Setup'), ('rules', 'Special')):
        if c.get(key): B.append(_line(label, c[key]))
    vs = c.get('vs')
    if vs and vs.endswith(' Save'): B.append(_line('Save', vs[:-5]))
    elif vs:
        roll = _roll_word(c.get('traits', []))
        # 'A or B (the one used to roll)': the roll and the Defense are the same Attribute, so say it once
        # Chapter 1, Attribute DCs (2026-11-21, the core rework A7): an Attribute is rolled against the target's DC of that Attribute
        dfn = "the same Attribute's DC" if vs.endswith('(the one used to roll)') else DEFENSE.get(vs, vs + ' DC' if vs in ('Body', 'Mind', 'Appeal', 'Instinct') else vs)
        B.append(_line(c.get('rollLabel', 'Attack'), (roll + ' ' if roll else '') + 'vs. ' + dfn))   # 'Check' on Break Free (2026-11-21)
    # the core rework batch 2 (book, Chapter 2, Effect Timing): a Bloodied / Strained line above the roll (bloodiedBefore / strainedBefore: the
    # target must already be so) or after the Tiers (bloodied / strained: this Action's damage counts)
    for key, label in (('bloodiedBefore', 'Bloodied'), ('strainedBefore', 'Strained'), ('eitherBefore', 'Bloodied/Strained')):
        if c.get(key): B.append(_line(label, c[key]))
    versions = c.get('versions', [])
    if len(versions) == 1: B += _version_lines(c, versions[0])
    # Versions whose lines are all the same are printed once (the audit B2-038, Seek: the bar says "1 or 2 AP", the Target line says what changes)
    elif versions and all(_version_lines(c, v) == _version_lines(c, versions[0]) for v in versions): B += _version_lines(c, versions[0])
    else:
        for v in versions:
            heading = cap(v['mode']) if v.get('mode') else version_cost(c, v)
            s['blocks'].append({'heading': heading, 'body': _version_lines(c, v)})
    if c.get('text'):
        B.append(_line('' if c.get('placeholder') else 'Passive' if s['passive'] else 'Effect', c['text']))
    after = [_line(label, c[key]) for key, label in (('bloodied', 'Bloodied'), ('strained', 'Strained'), ('either', 'Bloodied/Strained')) if c.get(key)]
    after += [_line('Special', c['notes'])] if c.get('notes') else []
    # an inline Action, one line in Lucas's format: Name — cost | Frequency | [traits] | Interrupt: ... | Effects: ...
    for a in c.get('inline', []):
        parts = [a.get('cost', ''), a.get('frequency', '')]
        if a.get('traits'): parts.append('[%s]' % ', '.join(cap(t) for t in a['traits']))
        for k in ('interrupt', 'trigger', 'target', 'requirements', 'effects'):
            if a.get(k): parts.append('%s: %s' % (cap(k), a[k]))
        after.append(_line('Special', '**%s** \u2014 %s' % (a['name'], ' | '.join(p for p in parts if p))))
    after += [_line('Special', m) for m in c.get('modifies', [])]
    if s['blocks']: s['after'] = after   # lines that follow the blocks and belong to the whole card (drawn under a rule)
    else: B += after
    return _rename(s)

def lines(c):
    """The card as plain lines ("Label: text"), for the search of a term (rules_tools.where)."""
    s = structure(c)
    out = [s['name'], ' \u00b7 '.join(str(x) for x in (s.get('ranks'), s['escalation'] and 'Escalation %s' % s['escalation'], s['frequency'], s['cost']) if x), s['flavor'] or '',
           ' \u00b7 '.join(cap(t) for t in s['traits'])]
    def part(d):
        o = ['%s: %s' % (k.capitalize(), d[k]) for k in ('distance', 'area', 'target') if d.get(k)]
        return o + [(l['label'] + ': ' if l['label'] else '') + l['text'] for l in d.get('body', [])]
    out += part(s)
    for b in s['blocks']: out += [' \u00b7 '.join([b['heading']] + [cap(t) for t in b.get('traits', [])])] + part(b)
    out += [l['label'] + ': ' + l['text'] for l in s['after']]
    return [o for o in out if o]

def expand(text, cards, fn, problems, render):
    """Replaces every `@@CARD:Name@@` line of a chapter with render(card). A card that is not in the files is left as a visible placeholder and reported."""
    def rep(m):
        name = m.group(1).strip()
        c = cards.get(name)
        if not c: problems.append(f'{fn}: @@CARD:{name}@@ is not in {CARDS_DIR}/'); return m.group(0)
        if c.get('book') is False: problems.append(f'{fn}: @@CARD:{name}@@ is a card the book does not show (book: false)'); return ''
        return render(c)
    return re.sub(r'^@@CARD:(.+?)@@[ \t]*$', rep, text, flags=re.M)
