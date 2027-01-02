// The candidate scales, tested. Calibrated like the book: PC damage x0.75, enemies scaled so that Basic Attacks alone give the normal fight's 38.
import {U,card,avg} from "./sim.mjs";
const S={ "two full (10-35% / 1.5 / 2)":{r:{1:1.2,2:1.2,3:1.2},e:{1:1.5,2:1.5,3:1.5},d:{1:2,2:2,3:2}},
 "recommended":{r:{1:1.2,2:.875,3:.85},e:{1:1.7,2:1.25,3:1.13},d:{1:2.2,2:1.65,3:1.5}},
 "today's cards":{r:{1:1.2,2:.75,3:.66},e:{1:1.1,2:1.13,3:1},d:{1:1.5,2:1.5,3:1.5}}};
const es=Number(process.argv[2]||0.76);
const show=(n,s)=>console.log(n.padEnd(52),`loss ${s.loss.toFixed(1)} rounds ${s.round.toFixed(2)} enc% ${s.es.toFixed(0)} day% ${s.ds.toFixed(0)} turn ${s.turn.toFixed(1)}`);
const o={fr:.75,es};
for(const l of ['easy','normal','hard','deadly']){show(l+' basics',avg(l,{},o));
 for(const n in S){const c=S[n];
  show(`${l} ${n}: Round 1 AP`,avg(l,{rounds:[[1,c.r[1]]]},o));
  show(`${l} ${n}: Round 2 AP`,avg(l,{rounds:[[2,c.r[2]]]},o));
  show(`${l} ${n}: Round 3 AP`,avg(l,{rounds:[[3,c.r[3]]]},o));
  for(const k of [1,2,3])show(`${l} ${n}: + Encounter ${k}`,avg(l,{rounds:[[2,c.r[2]]],enc:[[k,c.e[k]]]},o));
  for(const k of [2,3])show(`${l} ${n}: + Encounter 2, Daily ${k}`,avg(l,{rounds:[[2,c.r[2]]],enc:[[2,c.e[2]]],daily:[k,c.d[k]]},o));}}
console.log('\none use, recommended: average, share of a Standard, drops a fresh Standard (modelled spread)');
for(const w of 'LAR')for(const q of ['e','d'])for(const k of [1,2,3]){const m=S.recommended[q][k];let a=0,s=0,n=60000;for(let i=0;i<n;i++){const x=card(w,k,m).x;a+=x;s+=x>=50;}console.log(w,q,k+'AP',m,(a/n).toFixed(1),(2*a/n).toFixed(0)+'%','drops',(100*s/n).toFixed(0)+'%');}
