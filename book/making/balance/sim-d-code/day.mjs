import {fight,seed,HP} from "./sim.mjs";
const n=+process.argv[2]||60000,DAY=["SS","SSS","SS","SSS","GSSS"],RPH=16;
function day(o,R0){let h=[HP,HP,HP,HP],rp=[R0,R0,R0,R0],use=0,wounds=0,off=0,used=0,missed=0;
 for(const l of DAY){const r=fight(l,{...o,rp},h);off+=r.offer;used+=r.used;use+=r.rp;wounds+=r.downs;h=r.h;if(r.lose)return{use,wounds,lost:1,off,used,dry:0};
  for(let p=0;p<4;p++)while(rp[p]>0&&(h[p]<=0||HP-h[p]>=RPH)){rp[p]--;use++;h[p]=Math.min(HP,h[p]+RPH)}
  for(let p=0;p<4;p++)if(h[p]<=0)h[p]=1;}
 return{use,wounds,lost:0,off,used,dry:rp.some(x=>x<=0)?1:0}}
const run=(o,R0)=>{seed(3);const s={};for(let i=0;i<n;i++){const r=day(o,R0);for(const k in r)s[k]=(s[k]||0)+r[k]/n}return s};
for(const R0 of [7,4,2])for(const steel of [false,true]){const b=run({steel},R0),d=run({steel,arm:{kind:'deal',v:5}},R0);
 console.log(`Rally Points ${R0}, Steel Yourself in the fight ${steel}: used ${(b.use/4).toFixed(2)} a PC, Downs (Wounds) ${b.wounds.toFixed(2)} a day, lost ${(100*b.lost).toFixed(1)}%, someone dry ${(100*b.dry).toFixed(0)}%`);
 for(const [k,v] of [['pool',5],['ally',5],['guard',5]]){const a=run({steel,arm:{kind:k,v}},R0),R=m=>(((b[m]-a[m])/a.used)/((b[m]-d[m])/d.off)).toFixed(2);console.log(`   ${k}: a point used = Rally Points ${R('use')}  Downs ${R('wounds')}  day lost ${R('lost')}; used ${(a.used/a.off*100).toFixed(0)}%`);}}
