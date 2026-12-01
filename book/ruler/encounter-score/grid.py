from mc import *
import json
CV={'S':1,'E':2,'G':.5,'M':.3}
def v1(L,n): c=[CV[k] for k in L]; T=sum(c);Q=sum(x*x for x in c); return 100*(T*T+Q)/(2*n*n)
G=[]
lineups=['SS','SSS','SSSS','SSSSS','SSSG','SSSGG','SSGG','SGGGG','GGGGGG','GGGG','EG','ES','ESS','EE','EGGMMM','SGGMMM','SSMMM','MMMMMMMM','MMMMMM','SSSMMM','EMMM','ESG','SSSSSS']
for n in (3,4,5,6):
  for L in lineups:
    m,sd=mc(L,n,runs=1500,seed=7)
    G.append(dict(L=L,n=n,mc=m,sd=sd,v1=v1(L,n)))
json.dump(G,open('grid.json','w'))
print(len(G))
