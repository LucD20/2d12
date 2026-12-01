import json,statistics as st
G=[g for g in json.load(open('grid.json')) if 8<=g['mc']<=95]
P=[("P13",'ESGMM',84),("P14",'SSSGG',198),("P15",'EGGMMM',182),("P16",'SSSS',126),("P17",'SGGMMM',43),("P18",'EGGMMM',81),("P19",'EGGMMM',103),("P20",'SSSGG',111)]
P=[(a,L,100*r/182) for a,L,r in P]
def mk(w,c):
  def f(L,n):
    x=[w[k] for k in L]; T=sum(x);Q=sum(v*v for v in x); return (T*T+Q)/(2*n*n)+c*T/n
  return f
V={'A v1 (first draft)':mk({'S':1,'E':2,'G':.5,'M':.3},0),
   'B + first strike':mk({'S':1,'E':2,'G':.5,'M':.3},.25),
   'C + MC weights (E 1.7, G .45, M .2)':mk({'S':1,'E':1.7,'G':.45,'M':.2},.25),
   'D + weights (E 2, G .45, M .2)':mk({'S':1,'E':2,'G':.45,'M':.2},.25)}
for name,f in V.items():
  xs=[(f(g['L'],g['n']),g['mc']) for g in G]; k=sum(a*b for a,b in xs)/sum(a*a for a,b in xs)
  mmc=st.mean(abs(k*a-b) for a,b in xs); mx=max(abs(k*a-b) for a,b in xs)
  ys=[(f(L,4),v) for _,L,v in P]; kp=sum(a*b for a,b in ys)/sum(a*a for a,b in ys)
  mp=st.mean(abs(kp*a-b) for a,b in ys)
  # the playtest line-ups grouped (mean of the repeats)
  grp={}
  for _,L,v in P: grp.setdefault(L,[]).append(v)
  gm=st.mean(abs(kp*f(L,4)-st.mean(v)) for L,v in grp.items())
  print(f"{name:38} MC: mean err {mmc:4.1f} max {mx:4.1f} | playtests: each {mp:4.1f}, line-up means {gm:4.1f} (scale {100*kp:.0f})")
  print("     4 Std:",round(100*kp*f('SSSS',4)),"| 3 Std:",round(100*kp*f('SSS',4)),"| Elite+2G+3M:",round(100*kp*f('EGGMMM',4)),"| Std+2G+3M:",round(100*kp*f('SGGMMM',4)),"| 8 Minions:",round(100*kp*f('MMMMMMMM',4)),"| 4 Std vs 5:",round(100*kp*f('SSSS',5)))
