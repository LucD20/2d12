import json,re,sys,collections
sys.argv=[sys.argv[0]]+sys.argv[1:]
src=open(__file__.replace('c5e_share.py','c5e.py')).read().split("d=json.load(open(sys.argv[1]))")[0]
exec(src)
for f in sys.argv[1:]:
    d=json.load(open(f))
    for label,ms in (('ALL',d),('CR<=5',[m for m in d if cr(m)<=5]),('CR>5',[m for m in d if cr(m)>5])):
        sh=collections.Counter(); act=collections.Counter(); n=0; na=0; both=0; fd=0
        for m in ms:
            dealt=collections.Counter(); per=[]
            for k in ('actions','legendary_actions','special_abilities','reactions'):
                for a in m.get(k) or []:
                    c=collections.Counter()
                    for dice,ty in RX.findall(a.get('desc','') or ''): c[ty.lower()]+=avg(dice)
                    if c: per.append(c); dealt.update(c)
            tot=sum(dealt.values())
            if not tot: continue
            n+=1
            for t,v in dealt.items(): sh[t]+=v/tot
            for t in set(t for c in per for t in c): act[t]+=sum(1 for c in per if t in c)/len(per)
            a=analyze(m)
            if 'fire' in a['dealt']:
                fd+=1; both+= 'fire' in (a['res']|a['imm'])
        print(f"\n{f} {label} n={n}")
        print(' mean share of listed damage by type:',{t:f"{100*sh[t]/n:.1f}%" for t in TYPES}, 'physical',f"{100*sum(sh[t] for t in PHYS)/n:.0f}%")
        print(' mean share of damaging abilities carrying type:',{t:f"{100*act[t]/n:.1f}%" for t in TYPES})
        print(' fire dealers that resist/are immune to fire:',both,'/',fd)
