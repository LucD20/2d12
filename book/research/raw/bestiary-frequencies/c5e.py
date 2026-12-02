import json,re,sys,collections
PHYS={'bludgeoning','piercing','slashing'}
TYPES=['fire','cold','lightning','acid','poison','necrotic','radiant','psychic','thunder','force']
SPELL={'fire bolt':'fire','fireball':'fire','burning hands':'fire','scorching ray':'fire','flame strike':'fire','fire storm':'fire','wall of fire':'fire','delayed blast fireball':'fire','meteor swarm':'fire','flaming sphere':'fire','produce flame':'fire','heat metal':'fire','hellish rebuke':'fire','fire shield':'fire','incendiary cloud':'fire',
'ray of frost':'cold','cone of cold':'cold','ice storm':'cold','wall of ice':'cold','freezing sphere':'cold',
'lightning bolt':'lightning','shocking grasp':'lightning','chain lightning':'lightning','call lightning':'lightning','witch bolt':'lightning','storm of vengeance':'lightning',
'acid arrow':'acid','acid splash':'acid','poison spray':'poison','cloudkill':'poison',
'chill touch':'necrotic','blight':'necrotic','finger of death':'necrotic','inflict wounds':'necrotic','circle of death':'necrotic','harm':'necrotic','vampiric touch':'necrotic',
'sacred flame':'radiant','guiding bolt':'radiant','spirit guardians':'radiant','sunbeam':'radiant','sunburst':'radiant','divine word':'radiant','moonbeam':'radiant',
'thunderwave':'thunder','shatter':'thunder','vicious mockery':'psychic','phantasmal killer':'psychic','weird':'psychic','dissonant whispers':'psychic',
'magic missile':'force','eldritch blast':'force','disintegrate':'force','spiritual weapon':'force','blade barrier':'force','mage hand':None}
HEALSP=['cure wounds','healing word','heal','mass cure wounds','mass heal','regenerate','prayer of healing','mass healing word','lay on hands']
WEAP=['sword','scimitar','club','mace','spear','javelin','dagger','bow','crossbow','axe','morningstar','pike','glaive','halberd','trident','whip','rapier','staff','sling','maul','hammer','lance','flail','war pick','net','blowgun','dart','sickle','scythe']
METAL=['chain','plate','scale','splint','ring-mail','ring mail','breastplate','half-plate']
def cr(m):
    return float(m['challenge_rating'])
def texts(m):
    out=[]
    for k in ('special_abilities','actions','legendary_actions','reactions'):
        for a in m.get(k) or []:
            out.append((k,a.get('name',''),a.get('desc','') or ''))
    return out
def walk(o,acc):
    if isinstance(o,dict):
        if 'damage_type' in o and isinstance(o['damage_type'],dict):
            acc.append(((o['damage_type'].get('index') or o['damage_type'].get('name','')).lower(), o.get('damage_dice','')))
        for v in o.values(): walk(v,acc)
    elif isinstance(o,list):
        for v in o: walk(v,acc)
def avg(dice):
    t=0
    for n,dd,mod in re.findall(r'(\d+)d(\d+)\s*([+-]\s*\d+)?',dice or ''):
        t+=int(n)*(int(dd)+1)/2+(int(mod.replace(' ','')) if mod else 0)
    if t==0:
        mm=re.match(r'\s*(\d+)\s*$',dice or '')
        if mm: t=int(mm.group(1))
    return t
RX=re.compile(r'\(([^)]*\d+d\d+[^)]*)\)\s+(acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder) damage',re.I)
def analyze(m):
    r={}
    tx=texts(m)
    alltext=' '.join(t[2] for t in tx)
    dealt=collections.Counter()
    for k,n,dsc in tx:
        for dice,ty in RX.findall(dsc): dealt[ty.lower()]+=avg(dice)
    acc=[]
    for k in ('special_abilities','actions','legendary_actions','reactions'): walk(m.get(k) or [],acc)
    for ty,dice in acc:
        if ty not in dealt and (ty in PHYS or ty in TYPES): dealt[ty]+=avg(dice) or 1
    spelltypes=set(); low=alltext.lower()
    caster=any('spellcasting' in n.lower() for k,n,dsc in tx) or bool(re.search(r'casts? (one of )?the following spells',low))
    if caster:
        for sp,ty in SPELL.items():
            if ty and re.search(r'\b'+re.escape(sp)+r'\b',low): spelltypes.add(ty)
    r['dealt']=set(dealt)|spelltypes
    r['dealt_nospell']=set(dealt)
    tot=sum(dealt.values()); r['has_dmg']=tot>0
    r['nonphys_share']=(sum(v for k,v in dealt.items() if k not in PHYS)/tot) if tot else None
    def cls(lst):
        s=set(); phys=None
        for x in lst:
            xl=x.lower()
            for t in TYPES:
                if t in xl: s.add(t)
            if any(p in xl for p in PHYS):
                if 'nonmagical' in xl or "aren't" in xl: s.add('phys_nonmagical')
                else: s.add('phys_some')  # a single physical type outright
        joined=' '.join(x.lower() for x in lst)
        if all(p in joined for p in PHYS): s.add('phys_all3')
        return s
    r['res']=cls(m['damage_resistances']); r['imm']=cls(m['damage_immunities']); r['vul']=cls(m['damage_vulnerabilities'])
    r['cond']=set((c.get('index') or c.get('name','')).lower() for c in m['condition_immunities'])
    sp=m['speed']; r['fly']='fly' in sp; r['burrow']='burrow' in sp; r['swim']='swim' in sp; r['climb']='climb' in sp
    r['hover']='hover' in json.dumps(sp).lower()
    acts=[t for t in tx if t[0] in('actions','legendary_actions')]
    r['ranged_attack']=any(re.search(r'ranged (weapon |spell )?attack|melee or ranged',d,re.I) for k,n,d in acts)
    r['ranged_any']=r['ranged_attack'] or caster or any(re.search(r'\d+-foot (cone|line|radius)|within (30|60|90|120|150|300) feet',d,re.I) for k,n,d in acts)
    reach=[int(x) for k,n,d in acts for x in re.findall(r'reach (\d+) ?ft',d)]
    r['reach10']=any(x>=10 for x in reach); r['melee']=bool(reach)
    r['large']=any(s in m['size'] for s in ('Large','Huge','Gargantuan'))
    r['huge']=any(s in m['size'] for s in ('Huge','Gargantuan'))
    names=[n.lower() for k,n,d in acts]
    r['weapon']=any(re.search(r'(sword|scimitar|club|\bmace|spear|javelin|dagger|bow\b|axe\b|morningstar|\bpike|glaive|halberd|trident|\bwhip|rapier|staff|\bsling\b|\bmaul|hammer|\blance|flail|war pick|\bnet\b|blowgun|\bdart|sickle|scythe)',n) for n in names)
    r['wnames']=[n for n in names if re.search(r'(sword|scimitar|club|\bmace|spear|javelin|dagger|bow\b|axe\b|morningstar|\bpike|glaive|halberd|trident|\bwhip|rapier|staff|\bsling\b|\bmaul|hammer|\blance|flail|war pick|\bnet\b|blowgun|\bdart|sickle|scythe)',n)]
    arm=[]
    for a in m['armor_class']:
        for x in a.get('armor',[]) or []: arm.append(x['index'])
    r['armor_worn']=any(x!='shield' for x in arm)
    r['metal']=any(any(mm in x for mm in METAL) for x in arm)
    r['shield']='shield' in arm
    se=m['senses']; r['darkvision']='darkvision' in se; r['blindsight']='blindsight' in se; r['tremor']='tremorsense' in se; r['true']='truesight' in se
    r['dark_or_blind']=r['darkvision'] or r['blindsight'] or r['true']
    r['swarm']=m['name'].lower().startswith('swarm') or 'swarm' in m['type'].lower()
    r['pack']=any('pack tactics' in n.lower() for k,n,d in tx)
    r['caster']=caster
    r['regen']=any('regenerat' in n.lower() for k,n,d in tx)
    r['heal']=r['regen'] or any(re.search(r'\b'+h+r'\b',low) for h in HEALSP) or bool(re.search(r'regains? \d+|regains hit points|healing touch',low))
    r['magicres']=any('magic resistance' in n.lower() for k,n,d in tx)
    r['legendary']=bool(m.get('legendary_actions'))
    r['type']=re.split(r'[ (]',m['type'].lower())[0]
    return r
def pct(n,d): return f"{100*n/d:.0f}%" if d else '-'
def report(ms,label):
    A=[analyze(m) for m in ms]; N=len(A)
    print(f"\n##### {label}  N={N}")
    print('dealt (incl. listed damaging spells):',{t:pct(sum(t in a['dealt'] for a in A),N) for t in TYPES})
    print('dealt (no spells):',{t:pct(sum(t in a['dealt_nospell'] for a in A),N) for t in TYPES})
    D=[a for a in A if a['has_dmg']]
    print('physical only (of those with damage, n=%d):'%len(D),pct(sum(a['dealt']<=PHYS for a in D),len(D)),' any non-physical:',pct(sum(not a['dealt']<=PHYS for a in A),N))
    print('mean non-physical share of listed damage:',f"{100*sum(a['nonphys_share'] for a in D)/len(D):.0f}%", ' creatures with >=50% nonphys:',pct(sum(a['nonphys_share']>=.5 for a in D),len(D)))
    for k in('res','imm','vul'):
        print(k,{t:pct(sum(t in a[k] for a in A),N) for t in TYPES+['phys_nonmagical','phys_some','phys_all3']})
    print('res or imm',{t:pct(sum(t in a['res']|a['imm'] for a in A),N) for t in TYPES+['phys_nonmagical','phys_some','phys_all3']})
    print('any res/imm at all:',pct(sum(bool(a['res']|a['imm']) for a in A),N),' any vuln:',pct(sum(bool(a['vul']) for a in A),N))
    for k in ['fly','hover','burrow','swim','climb','ranged_attack','ranged_any','melee','reach10','large','huge','weapon','armor_worn','metal','shield','darkvision','blindsight','tremor','true','dark_or_blind','swarm','pack','caster','heal','regen','magicres','legendary']:
        print(f"  {k}: {pct(sum(a[k] for a in A),N)} ({sum(a[k] for a in A)})")
    print('  weapon or metal or shield:',pct(sum(a['weapon'] or a['metal'] or a['shield'] for a in A),N))
    cc=collections.Counter(c for a in A for c in a['cond'])
    print('cond imm:',{c:pct(n,N) for c,n in cc.most_common(14)})
    print('types:',{c:pct(n,N) for c,n in collections.Counter(a['type'] for a in A).most_common(15)})
    hum=[a for a in A if a['type']=='humanoid']
    print('humanoids weapon:',pct(sum(a['weapon'] for a in hum),len(hum)),'metal',pct(sum(a['metal'] for a in hum),len(hum)),'shield',pct(sum(a['shield'] for a in hum),len(hum)),len(hum))
    print('weapon-wielders by type:',collections.Counter(a['type'] for a in A if a['weapon']).most_common(8))
d=json.load(open(sys.argv[1]))
print(collections.Counter(n for m in d for n in analyze(m)['wnames']).most_common(60))
report(d,sys.argv[1]+' ALL')
report([m for m in d if cr(m)<=5],sys.argv[1]+' CR<=5')
report([m for m in d if 5<cr(m)<=12],sys.argv[1]+' CR 6-12')
report([m for m in d if cr(m)>12],sys.argv[1]+' CR 13+')
report([m for m in d if cr(m)<=5 and not re.split(r'[ (]',m['type'].lower())[0]=='beast'],sys.argv[1]+' CR<=5 non-beast')
