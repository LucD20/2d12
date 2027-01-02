import {fight,seed} from "./sim.mjs";
const n=40000,B=8;const avg2=(line,o,b)=>{seed(1000+b);const s={};for(let i=0;i<n;i++){const r=fight(line,o);for(const k in r)if(k!=='h')s[k]=(s[k]||0)+r[k]/n}return s};
const st=(l,o)=>[...Array(B)].map((_,b)=>avg2(l,o,b));
for(const [nm,line,o] of [["Easy 2S","SS",{}],["Normal 3S","SSS",{}],["Normal 3S front .4","SSS",{front:.4}],["Hard 3S+G","GSSS",{}],["Deadly 4S","SSSS",{}]]){
 const b=st(line,o),dl=st(line,{...o,arm:{kind:'deal',v:5}});console.log(nm);
 for(const [k,v,x] of [['last',8],['guard',3],['guard',4],['heal',5],['heal',5,{raise:true}],['heal',16],['takeall',1],['takelast',1],['bear',1],['bearlast',1]]){const a=st(line,{...o,...x,arm:{kind:k,v}});
  const m=(f)=>{const xs=b.map((y,i)=>f(y,a[i],dl[i])),mu=xs.reduce((s,z)=>s+z,0)/B;return mu.toFixed(2)};
  const u=z=>k.startsWith('heal')?z.heal:z.used;
  const eq=q=>m((y,z,d)=>((y[q]-z[q])/u(z))/((y[q]-d[q])/d.offer));
  console.log("  ",(k+" "+v+(x?" raise":"")).padEnd(14),"per point: Health",eq('loss')," anyDown",eq('any')," Downs",eq('downs')," lose",eq('lose')," | used",m((y,z)=>u(z)),"share",m((y,z)=>u(z)/(z.offer||1)),k==='last'?"enough "+m((y,z)=>z.saves/z.lasts)+" uses "+m((y,z)=>z.lasts)+" kept a use "+m((y,z)=>z.used/z.lasts)+" Downs saved a use "+m((y,z)=>(y.downs-z.downs)/z.lasts):"","| Downs saved",m((y,z)=>y.downs-z.downs));}}
// one Rally Point used in the fight (1 AP, one Strike fewer) against after it
for(const l of ["SSS","GSSS","SSSS"]){const p=q=>{seed(5);let s={a:0,d:0,l:0,t:0,rp:0};for(let i=0;i<200000;i++){const r=fight(l,{steel:q});s.a+=r.any/2e5;s.d+=r.downs/2e5;s.l+=r.lose/2e5;s.t+=r.loss/2e5;s.rp+=r.rp/2e5}return s};console.log(l,"no Steel",p(false),"Steel",p(true))}
