# The eight playtests on today's numbers (party Health 182, four PCs). raw = enemy damage attempted.
F=[("P13 E,S,G,2M(2t)",[2,1,.5,.3,.3],84,17.1),("P14 3S,2G",[1,1,1,.5,.5],198,17.7),("P15 E,2G,3M(2t)",[2,.5,.5,.3,.3,.3],182,11.3),
("P16 4S",[1]*4,126,17.8),("P17 S,2G,3M(2t)",[1,.5,.5,.3,.3,.3],43,20.6),("P18 E,2G,3M(2t)",[2,.5,.5,.3,.3,.3],81,13.0),
("P19 E,2G,3M(3t)",[2,.5,.5,.3,.3,.3],103,11.7),("P20 3S,2G",[1,1,1,.5,.5],111,18.3)]
def v1(c,n=4): T=sum(c);Q=sum(x*x for x in c);return 100*(T*T+Q)/(2*n*n)
import statistics as st
e1=[];e2=[]
for name,c,raw,p in F:
  a=100*raw/182; f=v1(c); g=f*17/p
  e1.append(a-f); e2.append(a-g)
  print(f"{name:18} actual {a:5.0f}  v1 {f:4.0f} ({a-f:+4.0f})  v1×party-dice {g:4.0f} ({a-g:+4.0f})")
print("mean abs error v1 %.1f, after the party's dice %.1f; mean (bias) %.1f / %.1f"%(st.mean(map(abs,e1)),st.mean(map(abs,e2)),st.mean(e1),st.mean(e2)))
print("mean of actual %.1f vs mean of v1 %.1f"%(st.mean(100*r/182 for _,_,r,_ in F), st.mean(v1(c) for _,c,_,_ in F)))
