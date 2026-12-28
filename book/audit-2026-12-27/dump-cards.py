#!/usr/bin/env python3
"""The rulebook audit (2026-12-27): writes the cards as plain lines into cards-text/, one file per source, for the readers to quote from.
Run from the repo's root: python3 book/audit-2026-12-27/dump-cards.py"""
import sys, os, re, glob
HERE = os.path.dirname(os.path.abspath(__file__)); BOOK = os.path.dirname(HERE)
sys.path.insert(0, BOOK); os.chdir(BOOK); import cards   # cards.py reads cards/ from the current folder
src = ''.join(open(f, encoding='utf8').read() for f in glob.glob(BOOK + '/rules-src/[0-9]*.md'))
shown = set(re.findall(r'@@CARD:([^@|]*)', src))
stage0 = lambda c: str(c.get('_file', '')).startswith('stage0/')
files = {}
for c in cards.load_book():
    if c['name'] in shown: key, tag = os.path.basename(c['_file']).replace('.json', ''), 'shown in the book'
    elif stage0(c) and not c.get('placeholder'): key, tag = os.path.basename(c['_file']).replace('.json', ''), 'NOT shown in the book as a card (Foundry\'s copy)'
    else: continue
    files.setdefault(key, []).append((c, tag))
for key, L in sorted(files.items()):
    out = ['# Cards from %s' % L[0][0]['_file'], '']
    for c, tag in L:
        ls = cards.lines(c)
        out += ['## ' + ls[0], '(%s%s)' % (tag, '; creature: ' + str(c['npc']) if c.get('npc') else '')] + ls[1:] + ['']
    t = '\n'.join(out); open('%s/cards-text/%s.md' % (HERE, key), 'w', encoding='utf8').write(t)
    print(key, len(L), 'cards', sum(tag.startswith('shown') for _, tag in L), 'shown', len(t.split()), 'words')
missing = shown - {c['name'] for L in files.values() for c, _ in L}; print('shown but not dumped:', missing or 'none')
