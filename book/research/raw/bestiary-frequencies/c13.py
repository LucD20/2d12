import re,sys,collections
L=open(sys.argv[1],errors='replace').read().split('\n')
idx=[i for i,l in enumerate(L) if re.search(r'Initiative:\s*[+\-–−]?\d',l)]
print('statblocks',len(idx))
TY=['fire','cold','lightning','acid','poison','negative energy','holy','psychic','thunder','force']
WRX=re.compile(r'\b(\w*sword|scimitar|\w*club|mace|spear|javelin|dagger|\w*bow|\w*axe|morningstar|pike|glaive|halberd|trident|whip|rapier|staff|sling|maul|\w*hammer|lance|flail|pick|blade|cleaver|knife|knives|arrow|shield)s?\b',re.I)
A=[]
for n,i in enumerate(idx):
    j=idx[n+1]-1 if n+1<len(idx) else min(len(L),i+60)
    blk=L[i:j]
    txt='\n'.join(blk); low=txt.lower()
    left=' '.join(l[:17] for l in blk[:8]).lower()
    a={}
    m=re.search(r'(\d+)(st|nd|rd|th) level|(0) level',low); a['level']=int(m.group(1) or m.group(3)) if m else None
    a['role']=next((r for r in ('mook','troop','wrecker','blocker','archer','spoiler','caster','leader') if re.search(r'\b'+r+r'\b',left)),'?')
    a['size']=next((s for s in ('huge','large','double-strength','triple-strength','weakling','normal') if s in left),'?')
    # attack lines: contain "vs. AC/PD/MD"
    atk=[l for l in blk if re.search(r'vs\.\s*(AC|PD|MD)',l)]
    a['ranged']=any(re.match(r'\s*(\w+\s+){0,3}R:',l[17:] if len(l)>17 else l) or re.search(r'\bR:\s',l) for l in atk)
    a['close']=any(re.search(r'\bC:\s',l) for l in atk)
    a['dealt']=set(t for t in TY if re.search(r'\b'+t+r' damage',low))
    a['res']=set(t for t in TY if re.search(r'resist '+t+r' \d+\+|'+t+r' resistance \d+\+|resist '+t+r'\b',low))
    a['res_all']=bool(re.search(r'resist damage \d+\+ to all|resist (melee|ranged|weapon|non-?magic\w*|energy|magic|damage)\b',low))
    a['res_weapon']=bool(re.search(r'resist (weapons?|non-?magic\w*|melee|ranged)|to all damage',low))
    mv=re.search(r'vulnerability:\s*([a-z ,]+)',low); a['vul']=set(t for t in TY if mv and t in mv.group(1)); a['anyvul']=bool(mv)
    a['fly']=bool(re.search(r'\bflight\b|\bfli(es|er)\b|\bflying\b|\bfly\b|winged',low))
    a['weapon']=any(WRX.search(l.split('vs.')[0]) for l in atk)
    a['heal']=bool(re.search(r'\bheals?\b \d+|regenerat|heals \d',low))
    a['type']=left
    A.append(a)
A=[a for a in A if a['level'] is not None]
def pct(n,d): return f"{100*n/d:.0f}%" if d else '-'
def rep(A,label):
    N=len(A); print(f"\n##### {label} N={N}")
    print('dealt',{t:pct(sum(t in a['dealt'] for a in A),N) for t in TY},'untyped only',pct(sum(not a['dealt'] for a in A),N))
    print('resist',{t:pct(sum(t in a['res'] for a in A),N) for t in TY},'any typed',pct(sum(bool(a['res']) for a in A),N),'broad (all/weapon/magic/ranged)',pct(sum(a['res_all'] for a in A),N),'weapon/melee/ranged/all',pct(sum(a['res_weapon'] for a in A),N))
    print('vuln',{t:pct(sum(t in a['vul'] for a in A),N) for t in TY},'any',pct(sum(a['anyvul'] for a in A),N))
    for k in('ranged','close','fly','weapon','heal'): print(' ',k,pct(sum(a[k] for a in A),N))
    print('role',{o:pct(n,N) for o,n in collections.Counter(a['role'] for a in A).most_common()})
    print('size',{o:pct(n,N) for o,n in collections.Counter(a['size'] for a in A).most_common()})
rep(A,'13A SRD ALL'); rep([a for a in A if a['level']<=4],'13A level 0-4'); rep([a for a in A if a['level']>4],'13A level 5+')
print(collections.Counter(a['level'] for a in A))
