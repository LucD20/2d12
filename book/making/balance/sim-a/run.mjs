import {U,card,avg} from "./sim.mjs";
console.log('units',JSON.stringify(U));
const show=(n,s)=>console.log(n.padEnd(44),`loss ${s.loss.toFixed(1)}±${s.se.toFixed(1)} rounds ${s.round.toFixed(2)} down ${s.down.toFixed(2)} enc% ${s.es.toFixed(0)} day% ${s.ds.toFixed(0)} dmg/turn ${s.turn.toFixed(1)}`);
console.log('## turn, exact: Longsword, 4 / 3 / 2 AP');
const [b,dd]=U.L;const plain=[b+2*dd,b+2*dd,b+dd];
for(const k of [1,2,3])for(const m of [.6,.7,.85,1,1.1,1.35]){const t=[4,3,2].map((a,i)=>{let r=a-k;if(r<0)return '-';let n=Math.min(2,r);return ((m*k*b+(n>0?b:0)+(n>1?dd:0))/plain[i]*100-100).toFixed(0)+'%'});console.log(k+'AP m'+m,t.join(' '));}
for(const fr of [1,.7]){console.log('\n#### friction',fr);
for(const l of ['normal','hard']){
 show(l+' basics only',avg(l,{}, {fr}));
 for(const r of [[1,1.2],[2,.65],[2,.85],[2,1],[2,1.2],[3,1.2]])show(`${l} Round ${r}`,avg(l,{rounds:[r]},{fr}));
 show(l+' two Round 2AP 1.2',avg(l,{rounds:[[2,1.2],[2,1.2]]},{fr}));
 for(const rm of [.7,1.2])for(const e of [1,1.25,1.5,1.75,2,2.5])show(`${l} Round2@${rm} + Enc2@${e}`,avg(l,{rounds:[[2,rm]],enc:[[2,e]]},{fr}));
 for(const rm of [.7,1.2])for(const e of [1.5,2,2.5,3])show(`${l} Round2@${rm}+Enc2@${rm<1?1.1:1.5}+Day2@${e}`,avg(l,{rounds:[[2,rm]],enc:[[2,rm<1?1.1:1.5]],daily:[2,e]},{fr}));
}}
console.log('\n## one use on a fresh creature (2 AP / 3 AP): avg, drops Grunt, drops Standard, half an Elite');
for(const w of 'LAR')for(const k of [2,3])for(const m of [1,1.2,1.5,1.75,2,2.5]){let g=0,s=0,e=0,a=0,n=40000;for(let i=0;i<n;i++){const x=card(w,k,m).x;a+=x;g+=x>=24;s+=x>=50;e+=x>=49.5;}console.log(w,k+'AP',m,(a/n).toFixed(1),(100*a/n/50).toFixed(0)+'% of S','G',(100*g/n).toFixed(0)+'%','S',(100*s/n).toFixed(0)+'%');}
