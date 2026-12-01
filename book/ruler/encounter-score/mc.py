import random, statistics as st, sys
# Rank-level fight with today's numbers. A PC: Health 45.5, a turn of 3 attacks (Tier 1 / 2 / 3 at .45 / .33 / .22, damage 2.5 / 7 / 12: about 17.8 a turn),
# Doomed repeats ignored (folded into the averages). Party kills the best target first (damage a turn / hits left). Down PCs stop acting (no healing).
# Enemies: Standard H50, 17 a turn (two swings of mean 8.5); Elite H99, 17 a turn + once an Encounter Action of 17; Grunt H24, 8.5 a turn; Minion 3 ticks, 7 a turn.
# Turns alternate (zipper), the side that starts chosen at random. Result: damage dealt to the PCs / party Health x 100.
TIER=[(.45,1,2.5),(.33,2,7.0),(.22,3,12.0)]
RANK={'S':dict(h=50,d=17,sw=2,cv=1),'E':dict(h=99,d=17,sw=2,cv=2,extra=17),'G':dict(h=24,d=8.5,sw=1,cv=.5),'M':dict(h=None,ticks=3,d=7,sw=1,cv=.3)}
def tier(r):
  x=r.random();a=0
  for p,t,dm in TIER:
    a+=p
    if x<a: return t,dm
  return 3,12.0
def swing(r,mean):  # enemy damage: Tier 1 0, Tier 2 mean*.75, Tier 3 mean*1.9 at .35/.43/.22 -> mean about mean
  x=r.random()
  if x<.35: return 0
  if x<.78: return mean*0.80*r.uniform(.4,1.6)
  return mean*1.98*r.uniform(.5,1.5)
def fight(lineup,n,r,sweep=0.0):
  pcs=[45.5]*n; dealt=0.0
  en=[]
  for k in lineup:
    R=RANK[k]; en.append(dict(k=k,h=R['h'],t=R.get('ticks'),d=R['d'],sw=R['sw'],extra=R.get('extra',0)))
  alive=lambda e:(e['h'] if e['h'] is not None else e['t'])>0
  def prio(e): return e['d']/(e['h']/6 if e['h'] is not None else e['t']/1.8)
  pcturn=[('P',i) for i in range(n)]; enturn=[('N',j) for j in range(len(en))]
  first=r.random()<.5
  for rnd in range(1,12):
    a=pcturn[:];b=enturn[:]; order=[]
    A,B=(a,b) if first else (b,a)
    while A or B:
      if A: order.append(A.pop(0))
      if B: order.append(B.pop(0))
    for side,i in order:
      live=[e for e in en if alive(e)]
      if not live: return 100*dealt/(45.5*n)
      if side=='P':
        if pcs[i]<=0: continue
        for s in range(3):
          live=[e for e in en if alive(e)]
          if not live: break
          tgt=max(live,key=prio); t,dm=tier(r)
          hits=[tgt]
          if sweep and r.random()<sweep:  # a Strike against up to 3 creatures (Strafe-like), Tier 1-ish damage to the others
            others=[e for e in live if e is not tgt]; hits+=others[:2]
          for h in hits:
            if h['h'] is None: h['t']-=t
            else: h['h']-=dm if h is tgt else 2.5
      else:
        e=en[i]
        if not alive(e): continue
        up=[k for k in range(n) if pcs[k]>0]
        if not up: return 100*dealt/(45.5*n)
        tot=sum(swing(r,e['d']/e['sw']) for _ in range(e['sw']))
        if e['extra'] and rnd==1: tot+=swing(r,e['extra']); e['extra']=0
        k=r.choice(up); pcs[k]-=tot; dealt+=tot
  return 100*dealt/(45.5*n)
def mc(lineup,n,runs=3000,seed=1,sweep=0.0):
  r=random.Random(seed); xs=[fight(lineup,n,r,sweep) for _ in range(runs)]
  return st.mean(xs), st.pstdev(xs)
