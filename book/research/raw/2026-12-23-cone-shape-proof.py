c=lambda a,b:max(abs(a),abs(b))+min(abs(a),abs(b))//2
D=lambda x,y,z:c(c(x,y),z)
def cone(n,d,lim,cut):
    R=range(-n,n+1);S=set()
    for x in R:
        for y in R:
            if not((y>abs(x)) if d=="straight" else (x>0 and y>0)) or c(x,y)>n: continue
            for z in R:
                m,q=max(abs(x),abs(y)),c(x,y)
                ok={"row <":abs(z)<m,"row <=":abs(z)<=m,"dist <":abs(z)<q,"dist <=":abs(z)<=q,"value":True}[lim]
                if ok and(not cut or D(x,y,z)<=n):S.add((x,y,z))
    return S
def tests(n,d,S):
    M={(x,y) for x,y,z in S}; H={m:max(z for x,y,z in S if(x,y)==m) for m in M}
    side={(z,y) for x,y,z in S}
    r={}
    r["starts at 1"]=sum(max(map(abs,p))==1 for p in S)==1
    r["within value"]=all(D(*p)<=n for p in S)
    if d=="straight":
        r["side = map"]=side==M
        r["turned = same"]={(z,y,x) for x,y,z in S}==S
        r["no horns"]=all(H[(x,y)]>=H[(x+1,y)] for x,y in M if x>=0 and(x+1,y) in M)
    r["air<=ground"]=all(sum((x,y,-h) in S for x,y in M)<=len(M) for h in range(n+1))
    return r
for lim in["row <","row <=","dist <","dist <=","value"]:
    for cut in(True,False):
        out={}
        for n in range(1,11):
            for d in("straight","corner"):
                for k,v in tests(n,d,cone(n,d,lim,cut)).items():
                    if not v: out.setdefault(k,[]).append(f"{n}{d[0]}")
        print(f"{lim:8}{'cut  ' if cut else 'uncut'}","ALL PASS" if not out else {k:" ".join(v[:6]) for k,v in out.items()})
# the corner, read along its diagonal rows (x + y the same): a row is as far as its nearest square
row=lambda x,y:(x+y+1)//2+((x+y)//2)//2
def across(n,lim):
    H={}
    for x in range(1,n+1):
        for y in range(1,n+1):
            if c(x,y)<=n: H[(x,y)]=max(z for z in range(n) if z<lim(x,y) and D(x,y,z)<=n)
    odd=[(x,y) for x,y in H if x<y-1 and (x+1,y-1) in H and H[(x,y)]>H[(x+1,y-1)]]
    return H,odd
for name,lim in(("ring",lambda x,y:max(x,y)),("distance",c),("diagonal row",row)):
    print("corner,",name,"| edges taller than the middle in Cones:",[n for n in range(1,11) if across(n,lim)[1]] or "none",
          "| never past its value:",all(D(x,y,z)<=n for n in range(1,11) for (x,y),z in across(n,lim)[0].items()))
print("diagonal row = distance for Cones",[n for n in range(1,11) if across(n,row)[0]==across(n,c)[0]])
H=across(5,row)[0];print("corner 5 ground from 0..5 up",[sum(v>=h for v in H.values()) for h in range(6)])
# is it the largest shape that looks like the map from above and from the side, within the value?
for n in range(1,11):
    M={(x,y) for x in range(-n,n+1) for y in range(1,n+1) if y>abs(x) and c(x,y)<=n}
    big={(x,y,z) for x,y in M for z in range(-n,n+1) if (z,y) in M and D(x,y,z)<=n}
    assert big==cone(n,"straight","row <",True)
print("largest-shape proof: holds for Cone 1 to 10")
bad=[(x,y,z) for y in range(1,11) for x in range(y) for z in range(y) if D(x,y,z)!=D(z,y,x)]
print("distance changes when turned:",len(bad),bad[:6])
for n in(3,5):
    for d in("straight",):
        S=cone(n,d,"row <",True);H={}
        for x,y,z in S:H[(x,y)]=max(H.get((x,y),0),z)
        print(n,d,"ground from 0..5 up",[sum((x,y,-h) in S for x,y in H) for h in range(6)])
        for y in range(n,0,-1):print("  "+" ".join(str(H.get((x,y),".")) for x in range(-n+1,n+1)))
