import json,math,statistics as st,itertools
G=[g for g in json.load(open('grid.json')) if 8<=g['mc']<=95]
def feats(g,w):
  c=[w[x] for x in g['L']]; return sum(c), sum(x*x for x in c), g['n']
def evalf(f,w,G=G):
  xs=[(f(*feats(g,w)),g['mc']) for g in G]
  # least squares for one scale k
  k=sum(a*b for a,b in xs)/sum(a*a for a,b in xs)
  e=[k*a-b for a,b in xs]; return k, st.mean(map(abs,e)), max(map(abs,e))
W0={'S':1,'E':2,'G':.5,'M':.3}
print("v1:",evalf(lambda T,Q,n:(T*T+Q)/(2*n*n),W0))
# U2: add a first-strike term c*T/n (fit c by grid)
best=None
for c in [x/100 for x in range(0,81,5)]:
  r=evalf(lambda T,Q,n:(T*T+Q)/(2*n*n)+c*T/n,W0)
  if not best or r[1]<best[1][1]: best=(c,r)
print("U2 first strike c=%.2f:"%best[0],best[1])
# U3: death spiral on top of U2: x*(1+s*x)
c=best[0]; b3=None
for s in [x/10 for x in range(0,11)]:
  r=evalf(lambda T,Q,n:(lambda x:x*(1+s*x))((T*T+Q)/(2*n*n)+c*T/n),W0)
  if not b3 or r[1]<b3[1][1]: b3=(s,r)
print("U2+U3 spiral s=%.1f:"%b3[0],b3[1])
# U4: weights refit (Elite, Grunt, Minion) with U2
b4=None
for e in [1.4,1.5,1.6,1.7,1.8,2.0]:
  for m in [.2,.25,.3]:
    for gg in [.45,.5,.55]:
      w={'S':1,'E':e,'G':gg,'M':m}
      r=evalf(lambda T,Q,n:(T*T+Q)/(2*n*n)+c*T/n,w)
      if not b4 or r[1]<b4[2][1]: b4=(w,c,r)
print("U2+U4 weights:",b4)
