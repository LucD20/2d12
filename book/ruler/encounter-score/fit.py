import json,math,statistics as st
G=json.load(open('grid.json'))
CV={'S':1,'E':2,'G':.5,'M':.3}
# the region that matters: scores 15..90 and mc 10..95
G=[g for g in G if 8<=g['mc']<=95]
def score(f):
  # scale-free: fit one constant k so k*f matches mc (least squares in log), report mean abs % error and max
  xs=[(f(g),g['mc']) for g in G]; xs=[(a,b) for a,b in xs if a>0]
  k=math.exp(st.mean(math.log(b/a) for a,b in xs))
  errs=[abs(k*a-b) for a,b in xs]; rel=[abs(math.log(k*a/b)) for a,b in xs]
  return k, st.mean(errs), max(errs), math.exp(st.mean(rel))-1
def TQ(g):
  c=[CV[x] for x in g['L']]; return sum(c), sum(x*x for x in c), len(c)
V={}
V['v1 (T²+Q)/2N²']=lambda g:(lambda T,Q,m:(T*T+Q)/(2*g['n']**2))(*TQ(g))
V['T² only']=lambda g:(lambda T,Q,m:T*T/g['n']**2)(*TQ(g))
V['CV a PC (linear)']=lambda g:(lambda T,Q,m:T/g['n'])(*TQ(g))
for name,f in V.items():
  k,mae,mx,rel=score(f); print(f"{name:22} k={k:6.1f}  mean abs err {mae:4.1f}  max {mx:4.1f}  mean rel {100*rel:4.0f}%")
