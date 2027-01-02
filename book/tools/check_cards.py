#!/usr/bin/env python3
"""Checks the wording of the cards against book/making/wording.md and frame.md.

  python3 book/tools/check_cards.py                 every card of book/cards/stage0/ and the Basic Actions
  python3 book/tools/check_cards.py Smite "Fire Bolt"   only these
  python3 book/tools/check_cards.py --file draft.json   a draft ({"cards": [...]}), compared with the live cards

WRONG breaks a written rule. LOOK may be right: a person decides. It never changes a file, and it
can't judge meaning: a clean card still needs a reader.
The exit code is 1 when a card is WRONG. The numbers in brackets are the rules of wording.md, and F with a number those of frame.md.
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CARDS = os.path.join(HERE, '..', 'cards')
FREQUENCIES = {'At-will', 'Turn', 'Round', 'Encounter', 'Daily', 'Encounter Zenith', 'Daily Zenith'}
TIER = re.compile(r'^Tier [123]( (or|and) [123])?$')
DAMAGE = r'(?:\d+ \+ )?\d+d\d+!?|\d\[[WD]\]|\[Mod\]'
ROLL = {'Attack', 'Save', 'Check'}


def load(path):
    with open(path, encoding='utf8') as f:
        return [dict(c, _file=os.path.basename(path)) for c in json.load(f)['cards']]


def live():
    out = []
    for p in sorted(glob.glob(os.path.join(CARDS, 'stage0', '*.json'))): out += load(p)
    return out + load(os.path.join(CARDS, 'basic-actions.json'))


_classes = set()
def classes():
    """The classes' names, read from their cards (a class has a Hallmark or an Encounter card; a folk has neither)."""
    if not _classes:
        for c in live():
            m = re.match(r'(\w+) (Hallmark|Encounter|Feature)', c.get('category') or '')
            if m and c['_file'] not in ('folk.json', 'bestiary.json'): _classes.add(m[1].lower())
    return _classes


def parts(c):
    """Each list of lines the reader sees as one: the card's own, then each Version's or Mode's."""
    yield '', c.get('body') or []
    for b in c.get('blocks') or []: yield b.get('heading', ''), b.get('body') or []


def tiers(body):
    return [l['text'] for l in body if TIER.match(l.get('label') or '')]


def check(c, new=False):
    wrong, look = [], []
    npc = c['_file'] == 'bestiary.json' or bool(c.get('npc'))
    cost, freq = str(c.get('cost') or ''), c.get('frequency')
    texts = [(l.get('label') or '', l.get('text') or '') for _, b in parts(c) for l in b]
    texts += [('Overcast', s.get('text') or '') for s in (c.get('overcast') or {}).get('stretches') or []]
    if c.get('overreach'): texts.append(('Overreach', c['overreach'].get('text') or ''))

    # the bar, the target, the Flavor
    if freq and freq not in FREQUENCIES: wrong.append(f'[2] unknown Frequency "{freq}"')
    if new and not cost: look.append('[2] no cost: a card with none says Passive')
    if cost and cost != 'Passive' and not freq and (' AP' in cost or 'R' in cost): wrong.append('[2] a cost and no Frequency')
    if re.search(r'\b0 ?(AP|R)\b|^0 or', cost) and freq in ('At-will', 'Turn', 'Round'):
        look.append(f'[3] {cost} on {freq}: only for a very circumstantial card')
    blocks = c.get('blocks') or []
    if cost and cost != 'Passive' and 'Out-of-Combat' not in (c.get('category') or '') and not any(x.get('target') or x.get('area') for x in [c] + blocks):
        look.append('[6] no Target: right only when it changes nothing but the ground')
    t = c.get('target') or ''
    if re.search(r'\bup to\b', t, re.I): wrong.append(f'[7] Target "{t}": drop "up to"')
    if re.match(r'\d', t): wrong.append(f'[7] Target "{t}": write the count in words')
    flavor = c.get('flavor') or ''
    if not flavor: wrong.append('[24] no Flavor')
    elif not npc and new and not re.search(r'\byour?\b|\byou\b', flavor, re.I): look.append('[24] the Flavor has no "you" or "your"')

    if re.search(r'[—“”’]', flavor): wrong.append('[25] the Flavor has an em dash or a curly quote')
    if new and flavor and not re.search(r'[.!?]$', flavor.strip()): wrong.append('[25] the Flavor has no period at the end')
    if new and len(re.findall(r'[.!?](?= [A-Z])', flavor)): look.append('[24] the Flavor has more than one sentence')

    weapon = any('weapon' in (b.get('traits') or []) for b in [c] + blocks) or c.get('category') == 'Weapon Technique'

    # the frame (book/making/frame.md, [F n])
    for b in blocks or [c]:
        tr = set((c.get('traits') or []) + (b.get('traits') or []))
        rolls = [l for l in (c.get('body') or []) + (b.get('body') or [] if b is not c else []) if l.get('label') in ROLL]
        for l in rolls:
            m = re.match(r'(Arms|Power|Signature|Body|Mind|Appeal|Instinct)\b', l['text'])
            if l['label'] == 'Attack' and m and m[1].lower() not in tr and 'split' not in tr: wrong.append(f'[F2] the Attack rolls {m[1]} and the card has no [{m[1]}]')
            if l['label'] == 'Save' and 'save' not in tr and not any(x['label'] == 'Attack' for x in rolls): wrong.append('[F3] a Save line and no [Save]')
            if l['label'] == 'Save' and not tr & {'power', 'arms', 'signature', 'body', 'mind', 'appeal', 'instinct'}: wrong.append('[F3] no trait sets the DC of the Save')
        if 'save' in tr and not any(l['label'] == 'Save' for l in rolls): wrong.append('[F3] [Save] and no Save line')
        area = c.get('area') or b.get('area')
        if bool(area) != ('area' in tr): look.append('[F21] ' + ('an Area line and no [Area]' if area else '[Area] and no Area line'))
    tr = set(c.get('traits') or [])
    cls = classes()
    own = (c.get('category') or '').split(' ')[0].lower() in cls   # a class's own spell (Heartfire) keeps the class trait
    extra = tr & ({'magical', 'handle', 'incanted'} | (set() if own else cls))
    if 'spell' in tr and extra: look.append('[F18] a spell prints ' + ', '.join(sorted(extra)))
    if c['_file'] == 'bestiary.json':   # creature.md
        if re.search(r'\[(W|D|Mod)\]', ' '.join(l.get('text') or '' for _, b in parts(c) for l in b)): wrong.append("[C9] a creature's damage is whole: no [W], [D] or [Mod]")
        if (c.get('distance') or '').strip() == 'Reach': wrong.append('[C13] write the creature\'s reach: "Reach (1)"')
    if 'spell' in tr:   # spell.md
        alltext = ' '.join((l.get('label') or '') + ': ' + (l.get('text') or '') for _, b in parts(c) for l in b)
        over = json.dumps(c.get('overcast') or '')
        if re.search(r'\bheighten\b', alltext + over, re.I): wrong.append('[S14] Heighten is listed: every spell has it')
        if re.search(r'\b(heals?|regains?|restores?) (\[[VR]\] )?\d[^.]*', alltext): look.append('[S17] no spell restores Health')
        if re.search(r'\bwhile held\b', alltext, re.I): wrong.append('[S10] "while held": write "while woven" or "while sustained"')
        if str(c.get('distance') or '').count('/') == 2 and 'ranged' not in tr: wrong.append('[S8] three distances and no [Ranged]')
        if 'sustained' in tr and 'R' in str(c.get('cost') or '').split(' ')[0]: look.append('[S10] a [Sustained] Reaction: ask Lucas')
        if 'Out-of-Combat' in (c.get('category') or '') and c.get('overcast'): wrong.append('[S24] an Out-of-Combat Spell has no Overcast: print its own "+1 Surge" line')
    k = re.match(r'(\w+) (Feature|Hallmark|Encounter)', c.get('category') or '')
    if k and k[1].lower() in cls and cost not in ('', 'Passive') and k[1].lower() not in tr: wrong.append(f'[F22] no [{k[1]}] on a class card')
    for label, x in texts:
        for m in re.finditer(r'(?:Boons?|Banes?) \(([A-Z]\w+)\)', x):
            if m[1] not in ('Field', 'Environment', 'Pressure', 'Support', 'Item', 'EoT', 'EoE'): wrong.append(f'[F27] {label}: no Boon or Bane is named "{m[1]}"')

    # each line
    for label, x in texts:
        if re.fullmatch(r'(\[[VR]\] )?0\.?', x.strip()): wrong.append(f'[13] {label} "{x}": a Tier that does nothing is never "0"')
        m = re.search(r'\b[Oo]n Tier [123]\b', x)
        if m: wrong.append(f'[12] {label}: "{m[0]}": write "on a Tier"')
        m = re.search(r'\b([Gg]ains?|[Hh]ave|[Hh]as) (\*\*)?\d+ Guard\b', x)
        if m: wrong.append(f'[22] {label}: "{m[0]}": write "Guard N"')
        m = re.search(r'\b(Advance|Evade|Pushed|Pulled|Slid|Reposition(ed)?)(\]\])? up to \d', x)
        if m: wrong.append(f'[21] {label}: "{m[0]}": the number is already a maximum')
        m = re.search(r'until (the start of )?(your|their) (next )?turn\b(?! ends)|\(save ends\)|\bsave ends\b(?! the)', x)
        if m: wrong.append(f'[17] {label}: "{m[0]}"')
        m = re.search(r'until the end of (your|their) next turn|while held\b', x)
        if m: look.append(f'[17] {label}: "{m[0]}"')
        if re.search(r'\(no Line of Effect needed\)', x) is None and re.search(r'(needs?|requires?|must have) Line of Effect', x):
            look.append(f'[9] {label}: Line of Effect is always needed')
        if '—' in x or '“' in x or '’' in x: wrong.append(f'[25] {label}: an em dash or a curly quote')
        if x and not re.search(r'[.!?)*]$', x.strip()) and label not in ROLL: wrong.append(f'[25] {label}: no period at the end')
        if (TIER.match(label) or label == 'Critical'):
            if re.match(r'\s*(' + DAMAGE + ')', x): wrong.append(f'[14] {label}: damage with no [V] or [R]')
            for m in re.finditer(r'\[[VR]\] (?:\d+ \+ )?\d+d\d+!?(?= *(?:[.;,+]|$))', x):
                if not weapon and '[W]' not in x and '[D]' not in x and '[Mod]' not in x:   # weapon damage takes the weapon's subtype
                    look.append(f'[14] {label}: "{m[0]}" has no subtype')
        if re.search(r'\b(the (target|creature|enemy|ally)|an enemy|an ally)\b[^.;]*[;,:] it\b|\bit still takes\b', x): look.append(f'[20] {label}: "it" for a creature?')
        m = re.search(r'\bafter the (Strike|Action) (has )?(resolves|resolved)\b', x)
        if m and label in ('Trigger', 'Interrupt'): wrong.append(f'[11] {label}: "{m[0]}": name what happened ("damages you")')
        if label in ('Trigger', 'Interrupt'):
            t = (c.get('target') or '').lower()
            if re.match(r'(one|two|you or one) ', t) and not re.search(r'\bthe targets?\b', x, re.I): look.append(f'[11] {label}: the Target is "{c["target"]}" and the moment never says "the target"')
            if t.startswith('the triggering') and re.search(r'\bthe target\b', x, re.I): look.append(f'[11] {label}: "the target" with Target "{c["target"]}": write "An enemy ..."')
            if re.search(r'\bwould (roll|miss|hit)\b', x): wrong.append(f'[11] {label}: no such moment in Chapter 2 ("would roll"): answer the Action\'s use')

    # the Tiers
    seen = {}
    for head, body in parts(c):
        has = set(re.findall(r'[123]', ' '.join(l.get('label') or '' for l in body if TIER.match(l.get('label') or ''))))
        if has and len(has) < 3: wrong.append(f'[13] {head or "the card"}: Tier {", ".join(sorted(set("123") - has))} is missing: write "No effect."')
        ts = tiers(body)
        if len(ts) == 3 and ts[1] == ts[2]: look.append(f'[15] {head or "the card"}: Tier 3 is the same as Tier 2')
        labels = [l.get('label') or '' for l in body]
        roll = next((i for i, l in enumerate(labels) if l in ROLL), None)
        first = next((i for i, l in enumerate(labels) if TIER.match(l)), None)
        for i, l in enumerate(labels):
            if first is not None and i > first and l in ('Requirement', 'Interrupt', 'Trigger', 'Setup'): wrong.append(f'[10] the {l} comes after the Tiers')
            if first is not None and i < first and l == 'Effect' and re.search(r'on a Tier \d', body[i]['text'], re.I): wrong.append('[10] an Effect above the Tiers reads them')
        special = [l['text'] for i, l in enumerate(body) if first is not None and i > first and l.get('label') == 'Special']
        if roll is not None and special and re.search(r'\b(rolls?|Attack|Strike|Save|Action)\b.*\b(Boons?|Banes?|Favored|Doomed)\b|\b(Boons?|Banes?)\b.*\b(roll|Attack|Strike|Save)\b', ' '.join(special)):
            look.append('[10] a Special about the roll goes above the roll')
        if ts:
            k = tuple(ts)
            if k in seen: (wrong if re.match(r'\d', head) else look).append(f'[16] "{head}" writes the same Tiers as "{seen[k]}"')
            seen[k] = head
    if re.search(r'on a Tier \d', ' '.join(l.get('text', '') for l in c.get('body') or [] if l.get('label') == 'Effect'), re.I) and not tiers(c.get('body') or []) and any(tiers(b.get('body') or []) for b in c.get('blocks') or []):
        wrong.append('[10] a line above the Versions or Modes reads the Tiers below it')
    return wrong, look


def ladder(c):
    """The printed dice of each part with a roll, for the cards that deal no weapon damage."""
    for _, body in parts(c):
        ts = [re.match(r'\[([VR])\] ((?:\d+ \+ )?\d+d\d+!?)', x) for x in tiers(body)]
        if len(ts) == 3 and all(ts): yield ' / '.join(m[1] + ' ' + m[2] for m in ts)


def listing(words):
    """One line a live card: --list [word ...] keeps the cards that say every word (name, traits, text)."""
    n = 0
    for c in live():
        text = ' '.join(f"{h} " + ' '.join(f"{l.get('label') or ''}: {l.get('text') or ''}" for l in b) for h, b in parts(c))
        if all(w.lower() in (json.dumps(c, ensure_ascii=False)).lower() for w in words):
            n += 1; print(' | '.join(str(x) for x in (c['name'], c.get('category') or c['_file'], ' '.join(filter(None, [c.get('cost'), c.get('frequency')])), ', '.join(c.get('traits') or []), re.sub(r'\s+', ' ', text).strip()[:230])))
    print(f'{n} cards')
    return 0


def main(args):
    if args[:1] == ['--list']: return listing(args[1:])
    everyone = live()
    if '--file' in args:
        i = args.index('--file'); cards = load(args[i + 1]); del args[i:i + 2]
        everyone = everyone + cards
    else: cards = everyone
    if args:
        missing = set(args) - {c['name'] for c in cards}
        if missing: sys.exit('no card named ' + ', '.join(sorted(missing)))
        cards = [c for c in cards if c['name'] in args]
    dice = {}
    for c in everyone:
        for l in ladder(c): dice.setdefault((c['_file'], l), set()).add(c['name'])
    names = {}
    for c in everyone: names.setdefault(c['name'], []).append(c)
    new = bool(args) or len(cards) < len(everyone)   # "you" in the Flavor is asked of new cards, and of a card named here
    bad = odd = 0
    for c in cards:
        wrong, look = check(c, new)
        # a creature's Climb Feature and the Climb Action share a name on purpose (cards.py)
        if len(names[c['name']]) > 1 and c['name'] != 'Climb': look.append('[23] a live card has this name (fine when this draft replaces it)')
        for l in ladder(c):
            others = dice[(c['_file'], l)] - {c['name']}
            if others and c['_file'] != 'bestiary.json': look.append(f'[dice guide 3.9] the same dice as {", ".join(sorted(others))}: {l}')
        bad += len(wrong); odd += len(look)
        if wrong or look:
            print(f'{c["name"]} ({c["_file"]})')
            for w in wrong: print('  WRONG', w)
            for w in look: print('  LOOK ', w)
    print(f'{len(cards)} cards: {bad} wrong, {odd} to look at')
    return 1 if bad else 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
