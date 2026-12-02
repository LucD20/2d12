import json,glob,collections,re,sys
TY=['fire','cold','lightning','acid','poison','corruption','holy','psychic','sonic']
RX=re.compile(r'\b(fire|cold|lightning|acid|poison|corruption|holy|psychic|sonic)\s+damage',re.I)
def an(d):
    r={'level':d['level']}
    roles=' '.join(d.get('roles') or [])
    r['org']=next((o for o in ('Minion','Horde','Platoon','Elite','Leader','Solo') if o in roles),'other')
    dealt=set(); sig=set(); ranged=False; reach=False; anydmg=False; heal=False
    for ft in d.get('features') or []:
        txt=json.dumps(ft)
        ab=ft.get('feature_type')=='ability'
        ts=set(t.lower() for t in RX.findall(txt))
        if ab or True: dealt|=ts
        if ft.get('ability_type')=='Signature Ability': sig|=ts
        dist=str(ft.get('distance') or '')
        hasdmg=bool(re.search(r'\d+\s+(\w+\s+)?damage',json.dumps(ft.get('effects') or [])))
        if ab and hasdmg and re.search(r'ranged \d+',dist,re.I): ranged=True
        m=re.search(r'melee (\d+)',dist,re.I)
        if ab and m and int(m.group(1))>=2: reach=True
        if re.search(r'regains? \d+ Stamina|regain Stamina|regains Stamina',txt,re.I): heal=True
    r['dealt']=dealt; r['sig']=sig; r['ranged']=ranged; r['reach2']=reach; r['heal']=heal
    def ks(v): return set(re.sub(r'[ \d]+$','',x).strip().lower() for x in (v or []))
    r['imm']=ks(d.get('immunities')); r['weak']=ks(d.get('weaknesses'))
    mv=(d.get('movement') or '').lower()
    r['fly']='fly' in mv; r['hover']='hover' in mv; r['teleport']='teleport' in mv; r['burrow']='burrow' in mv; r['climb']='climb' in mv
    sz=str(d.get('size')); r['large']=bool(re.match(r'[2-9]',sz)); r['huge']=bool(re.match(r'[3-9]',sz))
    r['anc']=[a.lower() for a in d.get('ancestry') or []]
    return r
def pct(n,d): return f"{100*n/d:.0f}%" if d else '-'
def rep(A,label):
    N=len(A); print(f"\n##### {label} N={N}")
    print('dealt',{t:pct(sum(t in a['dealt'] for a in A),N) for t in TY}, 'untyped only:',pct(sum(not a['dealt'] for a in A),N))
    print('signature typed',{t:pct(sum(t in a['sig'] for a in A),N) for t in TY})
    print('immunity(=resistance N)',{t:pct(sum(t in a['imm'] for a in A),N) for t in TY+['damage']},'any:',pct(sum(bool(a['imm']) for a in A),N))
    print('weak',{t:pct(sum(t in a['weak'] for a in A),N) for t in TY},'any:',pct(sum(bool(a['weak']) for a in A),N))
    for k in ['fly','hover','teleport','burrow','climb','ranged','reach2','large','huge','heal']:
        print(f"  {k}: {pct(sum(a[k] for a in A),N)}")
    print('org',{o:pct(n,N) for o,n in collections.Counter(a['org'] for a in A).most_common()})
    print('ancestry',[(o,pct(n,N)) for o,n in collections.Counter(x for a in A for x in a['anc']).most_common(14)])
fs=glob.glob(sys.argv[1]+'/Monsters/**/Statblocks/*.json',recursive=True)
A=[an(json.load(open(f))) for f in fs]
rep(A,'Draw Steel ALL'); rep([a for a in A if a['level']<=3],'Draw Steel level 1-3'); rep([a for a in A if a['level']>=4],'Draw Steel level 4+')
rep([a for a in A if a['org']!='Minion'],'Draw Steel non-minion ALL')
