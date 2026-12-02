import json,re,sys,collections
PHYS={'bludgeoning','piercing','slashing'}
TYPES=['fire','cold','electricity','acid','poison','void','vitality','spirit','mental','sonic','force','bleed']
SPELL={'ignition':'fire','fireball':'fire','breathe fire':'fire','blazing bolt':'fire','wall of fire':'fire','produce flame':'fire','burning hands':'fire','fire shield':'fire','flame strike':'fire','divine immolation':'fire','falling stars':'fire','heat metal':'fire',
'frostbite':'cold','ray of frost':'cold','howling blizzard':'cold','cone of cold':'cold','chilling spray':'cold','ice storm':'cold','polar ray':'cold','wall of ice':'cold',
'electric arc':'electricity','lightning bolt':'electricity','thunderstrike':'electricity','chain lightning':'electricity','shocking grasp':'electricity',
'caustic blast':'acid','acid grip':'acid','acid arrow':'acid','acid splash':'acid','cloudkill':'poison','toxic cloud':'poison','puff of poison':'poison','noxious vapors':'poison',
'void warp':'void','harm':'void','chill touch':'void','grim tendrils':'void','vampiric feast':'void','execute':'void','finger of death':'void','vampiric touch':'void','sudden blight':'void',
'vitality lash':'vitality','disrupt undead':'vitality','sunburst':'vitality','searing light':'vitality','holy light':'vitality',
'divine lance':'spirit','divine wrath':'spirit','spirit blast':'spirit','divine decree':'spirit','spiritual armament':'spirit',
'daze':'mental','phantom pain':'mental','phantasmal killer':'mental','vision of death':'mental','never mind':'mental','brain drain':'mental','weird':'mental',
'noise blast':'sonic','sound burst':'sonic','haunting hymn':'sonic','shatter':'sonic',
'force barrage':'force','magic missile':'force','telekinetic projectile':None,'disintegrate':None,'spiritual weapon':'force','blade barrier':'force'}
METAL=['chain shirt','chain mail','breastplate','scale mail','splint mail','half plate','full plate','plate','lamellar','banded mail','hellknight plate']
RXD=re.compile(r'\b(fire|cold|electricity|acid|poison|void|vitality|spirit|mental|sonic|force|bleed|bludgeoning|piercing|slashing|negative|positive)\b',re.I)
def analyze(x):
    r={}
    md=x.get('markdown','')
    i=md.find('**Speed**'); off=md[i:] if i>=0 else md
    off=re.sub(r'\]\([^)]*\)','',off).replace('[','')
    dealt=set(); strike=set()
    for line in re.findall(r'\*\*Damage\*\*([^\n]*)',off):
        for t in RXD.findall(line): strike.add(t.lower())
    dealt|=strike
    for seg in re.findall(r'\d+d\d+(?:\s*[+-]\s*\d+)?\s+(?:persistent\s+)?([a-z]+)(?:\s+damage|\s+and)',off,re.I):
        if RXD.fullmatch(seg): dealt.add(seg.lower())
    for seg in re.findall(r'\d+d\d+(?:\s*[+-]\s*\d+)?\s+persistent\s+([a-z]+)',off,re.I):
        if RXD.fullmatch(seg): dealt.add(seg.lower())
    dealt={{'negative':'void','positive':'vitality'}.get(t,t) for t in dealt}
    spells=[s.lower() for s in (x.get('spell') or [])]
    sp=set(SPELL[s] for s in spells if SPELL.get(s))
    r['dealt_nospell']=dealt; r['dealt']=dealt|sp; r['strike']=strike
    r['has_dmg']=bool(dealt)
    def keys(d):
        s=set()
        for k in (d or {}):
            kl=k.lower()
            for t in TYPES:
                if t==kl: s.add(t)
            if kl in PHYS: s.add('phys_some')
            if kl=='physical': s.add('phys_all')
            if kl in('all','all damage'): s.add('all')
            if kl in ('negative',): s.add('void')
            if kl in ('positive',): s.add('vitality')
            if kl in ('holy','unholy','cold iron','silver','orichalcum','adamantine','area damage','splash damage','precision','good','evil','lawful','chaotic','water','salt water','axe vulnerability','critical hits'): s.add(kl)
        return s
    r['res']=keys(x.get('resistance')); r['weak']=keys(x.get('weakness'))
    imm=[i.lower() for i in (x.get('immunity') or [])]
    r['immraw']=imm
    r['imm']=set(t for t in TYPES if t in imm)|({'phys_some'} if any(p in imm for p in PHYS) else set())|({'phys_all'} if 'physical' in imm else set())
    rr=x.get('resistance_raw') or ''
    r['phys_except']=bool(re.search(r'physical \d+ \(except',rr)) 
    spd=x.get('speed') or {}
    r['fly']='fly' in spd; r['swim']='swim' in spd; r['burrow']='burrow' in spd; r['climb']='climb' in spd
    r['ranged_attack']='**Ranged**' in md
    r['caster']=bool(spells)
    r['ranged_any']=r['ranged_attack'] or r['caster'] or bool(re.search(r'\d+-foot (cone|line|burst|emanation)|within \d\d+ feet',off,re.I))
    r['melee']='**Melee**' in md
    r['reach10']=bool(re.search(r'reach (1[0-9]|[2-9][0-9]|[1-9][0-9][0-9]) feet',off,re.I))
    sz=(x.get('size') or [''])[0]
    r['large']=sz in('Large','Huge','Gargantuan'); r['huge']=sz in('Huge','Gargantuan')
    m=re.search(r'\*\*Items\*\*\s*\n?([^\n]*)',md); items=m.group(1) if m else ''
    r['weapon']='/Weapons.aspx' in items
    r['armor']='/Armor.aspx' in items
    il=re.sub(r'\]\([^)]*\)','',items).replace('[','').lower()
    r['metal']=r['armor'] and any(mm in il for mm in METAL)
    r['shield']='/Shields.aspx' in items or 'shield' in il
    se=(x.get('sense') or '').lower()
    r['darkvision']='darkvision' in se; r['lowlight']='low-light' in se
    r['blindsight']=bool(re.search(r'tremorsense|echolocation|lifesense|thoughtsense|wavesense|scent \(precise|\(precise\)',se))
    r['dark_or_blind']=r['darkvision'] or r['blindsight']
    tr=[t.lower() for t in (x.get('trait_raw') or [])]
    r['tr']=tr
    r['swarm']='swarm' in tr; r['troop']='troop' in tr; r['mindless']='mindless' in tr
    r['heal']=bool(re.search(r'fast healing|regeneration',md,re.I)) or 'heal' in spells
    r['fasthealregen']=bool(re.search(r'fast healing|regeneration',md,re.I))
    r['level']=x.get('level')
    return r
def pct(n,d): return f"{100*n/d:.0f}%" if d else '-'
def report(A,label):
    N=len(A); print(f"\n##### {label} N={N}")
    print('dealt incl spells',{t:pct(sum(t in a['dealt'] for a in A),N) for t in TYPES})
    print('dealt no spells',{t:pct(sum(t in a['dealt_nospell'] for a in A),N) for t in TYPES})
    print('strike dmg types',{t:pct(sum(t in a['strike'] for a in A),N) for t in TYPES})
    D=[a for a in A if a['has_dmg']]
    print('physical only (n=%d):'%len(D),pct(sum(a['dealt']-{'bleed'}<=PHYS for a in D),len(D)), 'strikes physical only:',pct(sum(a['strike']-{'bleed'}<=PHYS for a in D),len(D)))
    K=TYPES+['phys_some','phys_all','all']
    print('res',{t:pct(sum(t in a['res'] for a in A),N) for t in K})
    print('imm',{t:pct(sum(t in a['imm'] for a in A),N) for t in K})
    print('res|imm',{t:pct(sum(t in a['res']|a['imm'] for a in A),N) for t in K})
    print('weak',{t:pct(sum(t in a['weak'] for a in A),N) for t in K+['holy','unholy','cold iron','silver','area damage','splash damage']})
    print('any res/imm(dmg):',pct(sum(bool((a['res']|a['imm'])&set(K)) for a in A),N),'any weak:',pct(sum(bool(a['weak']) for a in A),N),'phys res any (some/all/all dmg):',pct(sum(bool(a['res']&{'phys_some','phys_all','all'}) for a in A),N),'phys with exception:',pct(sum(a['phys_except'] for a in A),N))
    for k in ['fly','swim','burrow','climb','ranged_attack','ranged_any','melee','reach10','large','huge','weapon','armor','metal','shield','darkvision','lowlight','blindsight','dark_or_blind','swarm','troop','mindless','caster','heal','fasthealregen']:
        print(f"  {k}: {pct(sum(a[k] for a in A),N)} ({sum(a[k] for a in A)})")
    print('  weapon|metal|shield:',pct(sum(a['weapon'] or a['metal'] or a['shield'] for a in A),N))
    cc=collections.Counter(c for a in A for c in set(a['immraw']))
    print('imm raw:',{c:pct(n,N) for c,n in cc.most_common(30)})
    def has(a,*ks): return any(k in a['immraw'] for k in ks)
    print('COND: poison',pct(sum(has(a,'poison') for a in A),N),'fear(fear/mental/emotion)',pct(sum(has(a,'fear','fear effects','mental','emotion','frightened') for a in A),N),'charm(mental/emotion/controlled)',pct(sum(has(a,'mental','emotion','controlled','charm') for a in A),N),'prone',pct(sum(has(a,'prone') for a in A),N),'grab/restrain/immobilized',pct(sum(has(a,'grabbed','restrained','immobilized') for a in A),N),'prone or grab',pct(sum(has(a,'prone','grabbed','restrained','immobilized') for a in A),N),'blinded/visual',pct(sum(has(a,'blinded','visual') for a in A),N),'bleed',pct(sum(has(a,'bleed') for a in A),N),'sleep/unconscious',pct(sum(has(a,'sleep','unconscious') for a in A),N),'paralyzed',pct(sum(has(a,'paralyzed') for a in A),N),'precision/crit',pct(sum(has(a,'precision','critical hits') for a in A),N))
    hum=[a for a in A if 'humanoid' in a['tr']]
    print('humanoid:',len(hum),'weapon',pct(sum(a['weapon'] for a in hum),len(hum)),'metal',pct(sum(a['metal'] for a in hum),len(hum)),'shield',pct(sum(a['shield'] for a in hum),len(hum)))
    print('top traits:',[(t,pct(n,N)) for t,n in collections.Counter(t for a in A for t in a['tr']).most_common(22)])
src=[]
for f in sys.argv[1:]:
    src+= [h['_source'] for h in json.load(open(f))['hits']['hits']]
A=[analyze(x) for x in src]
lab='+'.join(sys.argv[1:])
report(A,lab+' ALL')
report([a for a in A if a['level']<=5],lab+' level<=5')
report([a for a in A if 5<a['level']<=12],lab+' level 6-12')
report([a for a in A if a['level']>12],lab+' level 13+')
