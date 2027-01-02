import { count, goFirst } from "/home/user/2d12/book/ruler/exact/lineup.mjs";
// (a1) the book's formula: kill order small first; loss = S% x 182; Health per CV 50. value of 1 damage = (182/(2*16*50))*2*alive/2...
const H=182,N=4;
console.log("formula: Health saved per damage = 0.91 x alive CV / N; 1 prevented =");
for(const a of [1,2,3,4]) console.log(a,(H/(N*N*50)*a).toFixed(3),(1/(H/(N*N*50)*a)).toFixed(2));
// (a2) turns removed: the Ruler's own count with the first (or last) enemy's Health a little lower
const V=dice=>[{pool:"V",sub:"Sl",dice}];const mkT=(a,b,c)=>({t1:V(a),t2:V(b),t3:V(c),crit:V("1d10!")});const W={Longsword:mkT("1d4!","8 + 1d4!","11 + 2d6!"),Arming:mkT("1d4!","5 + 1d4!","6 + 2d6!"),Bow:mkT("1d4!","3 + 1d4!","3 + 2d6!")};
import { hit } from "/home/user/2d12/book/ruler/exact/hit.mjs"; import { rollOdds } from "/home/user/2d12/book/ruler/exact/roll.mjs";
const K={S:{health:50,damage:17},G:{health:24,damage:8.5},E:{health:99,damage:17,once:17}};
for(const w in W){const n={kind:"attack",mod:2,dc:13},turn=[n,{...n,doomed:true},{...n,doomed:true}].map(r=>({roll:r,tiers:W[w]}));
 let m;try{m=turn.map(t=>hit({odds:rollOdds(t.roll),tiers:t.tiers}).mean)}catch(e){console.log(e.message);break}
 console.log(w,m.map(x=>x.toFixed(2)).join(" "));
 for(const [nm,l] of [["2S","SS"],["3S","SSS"],["E+S","SE"],["3S+G","GSSS"],["4S","SSSS"],["2E","EE"]]){
  const mk=(i,dh)=>{const e=[...l].map((k,j)=>({...K[k],turn,health:K[k].health-(j===i?dh:0)}));return count({pcs:4,first:.5,enemies:e}).damage};
  const b=mk(-1,0),o=[0,l.length-1].map(i=>(b-mk(i,10))/10), all=[...l].map((k,i)=>(b-mk(i,10))/10), hs=[...l].map(k=>K[k].health), avg=all.reduce((s,x,i)=>s+x*hs[i],0)/hs.reduce((a,b)=>a+b);
  console.log(" ",nm,"loss%",(100*b/182).toFixed(0),"saved per dmg first/last/avg",o.map(x=>x.toFixed(2)).join(" "),avg.toFixed(2),"=> 1 kept =",o.map(x=>(1/x).toFixed(1)).join(" "),(1/avg).toFixed(1));}}
