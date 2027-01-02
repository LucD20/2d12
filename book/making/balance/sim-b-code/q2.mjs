import {run,WEAPONS,K,seed,roll,cardDmg,cardX} from './sim.mjs';
const CAL={pcMit:0.75,enMit:0.6};const o=[];const P=s=>o.push(s);
const MS=[1,1.25,1.5,1.75,2,2.25,2.5,2.75];const part=process.argv[2]||'all';
const pct=(a,b)=>b?(100*a/b).toFixed(0):'-';
if(part==='drop'||part==='all'){
// one use against a fresh creature
P('## Q2 A. One use against a fresh creature (500,000 uses a cell)\n');
P('Chance that one use takes 50 Health (a fresh Standard, or half an Elite) / 24 (a fresh Grunt). First number: the dice as written. Second: at the table (x0.75, the calibration).\n');
P('| AP | m | LS mean | LS 50 | LS 24 | AS mean | AS 50 | AS 24 | RB mean | RB 50 | RB 24 |');P('|---|---|---|---|---|---|---|---|---|---|---|');
seed(4242);
for(const ap of [1,2,3])for(const m of [...MS,3,3.5]){const row=[];
  for(const k of ['LS','AS','RB']){const w=WEAPONS[k],c={ap,m};let s=0,a50=0,a24=0,b50=0,b24=0;const N=500000;
    for(let i=0;i<N;i++){const t=roll(2,13,false);const v=cardDmg(c,w,t);s+=v;if(v>=50)a50++;if(v>=24)a24++;if(v*0.75>=50)b50++;if(v*0.75>=24)b24++}
    row.push((s/N).toFixed(1),`${(100*a50/N).toFixed(0)}% / ${(100*b50/N).toFixed(0)}%`,`${(100*a24/N).toFixed(0)}% / ${(100*b24/N).toFixed(0)}%`)}
  P(`| ${ap} | ${m} | ${row.join(' | ')} |`)}
P('')}
function table(title,kit,lineups,N,nEncs,aps,ms=MS){
  P(`## ${title}\n`);
  for(const l of lineups){const B=run({...CAL,...kit},l,N,11);
    P(`**${l}**, no Encounter card: rounds ${B.f('rounds',2)}, Health lost ${B.f('lost')}%, Down ${B.f('downs',2)}, won ${B.f('win',1,100)}%, damage a PC turn ${B.f('dmgTurn',1)}.\n`);
    P('| Cards | AP | m | Share of damage % | Card turn / other turn | Overkill % | Kills a use | Rounds | Health lost % | saved | Down | Won % | Held to round 3: lost % | used % |');P('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
    for(const n of nEncs)for(const ap of aps)for(const m of ms){
      const A=run({...CAL,...kit,enc:{ap,m},nEnc:n},l,N,13);const H=run({...CAL,...kit,enc:{ap,m},nEnc:n,encHold:3},l,N,17);
      const tr=(A.m('turnE')/A.m('nTurnE'))/(A.m('turnO')/A.m('nTurnO'));
      P(`| ${n} | ${ap} | ${m} | ${A.f('shareE')} | ${tr.toFixed(2)} | ${pct(A.m('overE'),A.m('overE')+A.m('effE'))} | ${(A.m('killsE')/A.m('usesE')).toFixed(2)} | ${A.f('rounds',2)} | ${A.f('lost')} | ${(B.m('lost')-A.m('lost')).toFixed(1)} | ${A.f('downs',2)} | ${A.f('win',1,100)} | ${H.f('lost')} | ${pct(H.m('usesE'),4*n)} |`)}
    P('')}}
if(part==='main'||part==='all')table('Q2 B. Fights with Encounter cards, kit A (Basic Attacks and the card), 8,000 fights a cell',{},['easy','normal','hard','deadly'],8000,[1],[1,2,3]);
if(part==='two')table('Q2 C. Two Encounter cards a PC, kit A, 8,000 fights a cell',{},['normal','hard','deadly'],8000,[2],[1,2,3]);
if(part==='elite')table('Q2 D. An Elite and a Standard, kit A, 8,000 fights a cell',{},['normalE'],8000,[1,2],[1,2,3]);
if(part==='kitb')table('Q2 E. Kit B: a 2 AP Round card at m 1.2 used every turn, all of it damage, 8,000 fights a cell',{round:{ap:2,m:1.2}},['normal','hard'],8000,[1],[1,2,3]);
if(part==='var'){
  table('Q2 F. The party spreads its attacks (each PC their own enemy)',{pcFocus:false},['normal'],8000,[1],[2],[1.5,2,2.5]);
  table('Q2 G. The enemies focus the weakest PC',{enFocus:true},['hard'],8000,[1],[2],[1.5,2,2.5]);
  table('Q2 H. Four Longswords',{party:['LS','LS','LS','LS']},['normal'],8000,[1],[2],[1.5,2,2.5]);
  table('Q2 I. Four Recurve Bows',{party:['RB','RB','RB','RB']},['normal'],8000,[1],[2],[1.5,2,2.5]);
  table('Q2 J. The card thrown at the focus target whatever its Health (no choice of a fuller target)',{smartBig:false},['normal'],8000,[1],[2,3],[1.5,2,2.5]);
  table('Q2 K. Minions and an Elite (an Elite, 2 Grunts, 3 Minions)',{},['deadlyM'],8000,[1],[2],[1.5,2,2.5]);}
console.log(o.join('\n'));
