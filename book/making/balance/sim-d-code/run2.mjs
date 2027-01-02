import {avg,fight,seed,HP} from "./sim.mjs";
const n=+process.argv[2]||200000;
// per point: effect of a point USED (kept off) against a point DEALT (raw, overkill counted). batches give the spread.
const B=8;
const stats=(line,o)=>{const a=[];for(let b=0;b<B;b++)a.push(avg2(line,o,n/B,b));return a};
function avg2(line,o,m,b){seed(1000+b);const s={};for(let i=0;i<m;i++){const r=fight(line,o);for(const k in r)if(k!=='h')s[k]=(s[k]||0)+r[k]/m}return s}
for(const [nm,line,o] of [["Easy 2S","SS",{}],["Normal 3S","SSS",{}],["Normal 3S cards","SSS",{cards:1.35}],["Normal E+S","SE",{}],["Hard 3S+G","GSSS",{}],["Deadly 4S","SSSS",{}],["Deadly 4S focus","SSSS",{focus:.5}]]){
 const b=stats(line,o),dl=stats(line,{...o,arm:{kind:'deal',v:5}});console.log(nm);
 for(const [k,v] of [['pool',5],['ally',5],['ally',8],['big',8],['last',8],['half',1],['guard',3],['guard',6],['guardself',4],['heal',5]]){const a=stats(line,{...o,arm:{kind:k,v}});
  const R=m=>{const xs=b.map((x,i)=>((x[m]-a[i][m])/(k==='heal'?a[i].heal:a[i].used))/((x[m]-dl[i][m])/dl[i].offer)),mu=xs.reduce((s,x)=>s+x,0)/B,sd=Math.sqrt(xs.reduce((s,x)=>s+(x-mu)**2,0)/(B-1)/B);return mu.toFixed(1)+"±"+sd.toFixed(1)};
  const u=a.reduce((s,x)=>s+x.used,0)/B,of=a.reduce((s,x)=>s+x.offer,0)/B;console.log("  ",(k+" "+v).padEnd(12),"a point used is worth: Health",R('loss')," any Down",R('any')," Downs",R('downs')," lose",R('lose'),"  used a fight",u.toFixed(1),k==='half'?'':'share '+(u/of*100).toFixed(0)+'%');}}
