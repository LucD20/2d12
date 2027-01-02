import {fight,newParty,between,flat,Acc,seed,DEF,LINEUPS,run,K,WEAPONS,roll,cardDmg} from './sim.mjs';
const CAL={pcMit:0.75,enMit:0.6};const o=[];const P=s=>o.push(s);const part=process.argv[2];
const DAY=['easy','normal','easy','normal','hard'];
// regime: 'day' (no rest between fights) or 'rest' (fresh before every fight). when: index of the fight the Daily is kept for, or -1 = every fight it can
function day(cfg0,regime,when,N,sd){const cfg={...DEF,...CAL,...cfg0};seed(sd*104729+3);const A=new Acc();
  for(let i=0;i<N;i++){let party=newParty(cfg);const r={lost:0,downs:0,fail:0,tot:0,effD:0,usesD:0,rounds:0,rp:0,dLost:NaN,dShare:NaN,dRounds:NaN,hardLost:0,overD:0,deadD:0,killsD:0};
    for(let f=0;f<DAY.length;f++){if(regime==='rest')party=newParty(cfg);
      const use=when<0||when===f;const S=fight(cfg,LINEUPS[DAY[f]].list,party,use);const F=flat(S,cfg);
      r.lost+=F.lost;r.downs+=F.downs;r.tot+=F.tot;r.effD+=F.effD;r.usesD+=F.usesD;r.rounds+=F.rounds;r.overD+=F.overD;r.deadD+=F.deadD;r.killsD+=F.killsD;
      if(regime==='rest')r.rp+=party.reduce((s,p)=>s+cfg.rally-p.rp,0);
      if(F.usesD>0&&(when===f||(when<0&&f===4))){r.dLost=F.lost;r.dShare=F.shareD;r.dRounds=F.rounds}
      if(f===4)r.hardLost=F.lost;
      if(!S.win){r.fail=1;break}
      between(cfg,party)}
    if(regime!=='rest')r.rp=party.reduce((s,p)=>s+cfg.rally-p.rp,0);
    r.shareDay=100*r.effD/r.tot;A.add(r)}
  return A}
const MS=[1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5];
function block(title,kit,N,aps){
  P(`## ${title}\n`);
  const B0=day(kit,'day',-1,N,1),R0=day(kit,'rest',-1,N,2);
  P(`No Daily card. **A day of five fights:** Health lost over the day ${B0.f('lost')} (percent of the party's Health, the five fights added), the hard fight ${B0.f('hardLost')}, Rally Points used ${B0.f('rp')} of 24, PCs Down ${B0.f('downs',2)}, days lost ${B0.f('fail',2,100)}%. **A Rest before every fight:** ${R0.f('lost')}, the hard fight ${R0.f('hardLost')}, Down ${R0.f('downs',2)}.\n`);
  P('| AP | m | Kept for the hard fight: its share of that fight % | that fight, Health lost % | its share of the day % | Day: Health lost | saved by 1 use | Rally Points | Used in the first normal fight: saved | A Rest before every fight: share of the day % | Health lost | saved by 5 uses | Rest gains over the day |');
  P('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for(const ap of aps)for(const m of MS){const k={...kit,daily:{ap,m}};
    const A=day(k,'day',4,N,5),Bf=day(k,'day',1,N,7),C=day(k,'rest',-1,N,9);
    const s1=B0.m('lost')-A.m('lost'),s1b=B0.m('lost')-Bf.m('lost'),s5=R0.m('lost')-C.m('lost');
    P(`| ${ap} | ${m} | ${A.f('dShare')} | ${A.f('dLost')} | ${A.f('shareDay')} | ${A.f('lost')} | ${s1.toFixed(1)} ±${Math.hypot(A.se('lost'),B0.se('lost')).toFixed(1)} | ${A.f('rp')} | ${s1b.toFixed(1)} | ${C.f('shareDay')} | ${C.f('lost')} | ${s5.toFixed(1)} ±${Math.hypot(C.se('lost'),R0.se('lost')).toFixed(1)} | ${(s5-s1).toFixed(1)} |`)}
  P('')}
if(part==='a')block('Q3 A. The Daily card, kit A with one 2 AP Encounter card at m 1.5 (6,000 days a cell)',{enc:{ap:2,m:1.5},nEnc:1},6000,[1,2,3]);
if(part==='b')block('Q3 B. The Daily card with no Encounter card beside it (6,000 days a cell)',{},6000,[2]);
if(part==='c'){
  P('## Q3 C. A day of one fight: the Daily in a single fresh fight, kit A with one 2 AP Encounter card at m 1.5 (8,000 fights a cell)\n');
  for(const l of ['normal','hard','deadly']){const B=run({...CAL,enc:{ap:2,m:1.5},nEnc:1},l,8000,21);
    P(`**${l}**, no Daily: rounds ${B.f('rounds',2)}, Health lost ${B.f('lost')}%, Down ${B.f('downs',2)}.\n`);
    P('| AP | m | Daily share of damage % | Encounter share % | Daily turn / plain turn | Overkill % | Kills a use | Rounds | Health lost % | saved | Down |');P('|---|---|---|---|---|---|---|---|---|---|---|');
    for(const ap of [1,2,3])for(const m of MS){if(![1.5,2,2.5,3,3.5].includes(m)&&ap!==2)continue;
      const A=run({...CAL,enc:{ap:2,m:1.5},nEnc:1,daily:{ap,m}},l,8000,23);
      const tr=(A.m('turnD')/A.m('nTurnD'))/(A.m('turnO')/A.m('nTurnO'));
      P(`| ${ap} | ${m} | ${A.f('shareD')} | ${A.f('shareE')} | ${tr.toFixed(2)} | ${(100*A.m('overD')/(A.m('overD')+A.m('effD'))).toFixed(0)} | ${(A.m('killsD')/A.m('usesD')).toFixed(2)} | ${A.f('rounds',2)} | ${A.f('lost')} | ${(B.m('lost')-A.m('lost')).toFixed(1)} | ${A.f('downs',2)} |`)}
    P('')}}
if(part==='d'){
  P('## Q4. A dead use (Tier 1), and half damage on a Tier 1\n');
  const p1=K.p[1];
  P(`Exact-odds check (3,000,000 rolls, +2 against 13): Tier 1 ${(100*p1).toFixed(1)}%, Tier 2 ${(100*K.p[2]).toFixed(1)}%, Tier 3 ${(100*K.p[3]).toFixed(1)}%. Doomed: Tier 1 ${(100*K.pd[1]).toFixed(1)}%.\n`);
  P(`- One Encounter card: dead in ${(100*p1).toFixed(0)}% of fights. Two cards: both dead in ${(100*p1*p1).toFixed(1)}% of fights, at least one dead in ${(100*(1-(1-p1)**2)).toFixed(0)}%.`);
  P(`- Over a day of five fights with one Encounter card: ${(5*p1).toFixed(1)} dead uses on average; no dead use at all in ${(100*(1-p1)**5).toFixed(0)}% of days; three or more in ${(100*[3,4,5].reduce((s,k)=>s+[10,5,1][k-3]*p1**k*(1-p1)**(5-k),0)).toFixed(0)}%.`);
  P(`- The Daily: dead on ${(100*p1).toFixed(0)}% of days. In a party of four, at least one PC's Daily is dead on ${(100*(1-(1-p1)**4)).toFixed(0)}% of days, and all four on ${(100*p1**4).toFixed(1)}%.`);
  P(`- Half of the Tier 2 damage on a Tier 1, **added** to the card: the average rises by ${(100*0.5*p1/(K.p[2]+1.6*K.p[3])).toFixed(1)}% (an m 1.5 card plays as ${(1.5*(1+0.5*p1/(K.p[2]+1.6*K.p[3]))).toFixed(2)}, an m 2.0 as ${(2*(1+0.5*p1/(K.p[2]+1.6*K.p[3]))).toFixed(2)}).`);
  P(`- Half on a Tier 1 **at the same average**: the Tier 2 and Tier 3 numbers fall by ${(100*(1-(K.p[2]+1.6*K.p[3])/(0.5*p1+K.p[2]+1.6*K.p[3]))).toFixed(1)}%.\n`);
  P('| Card | Tier 1 | Mean of a use (AS) | SD of a use | Uses of 0 | Takes 24 (x0.75) | Takes 50 (x0.75) | normal: Health lost % | share % | hard: Health lost % | share % |');P('|---|---|---|---|---|---|---|---|---|---|---|');
  seed(777);
  for(const [lab,fr,ap,m] of [['Encounter 2 AP 1.5','E',2,1.5],['Encounter 2 AP 2.0','E',2,2],['Encounter 2 AP 2.5','E',2,2.5],['Daily 2 AP 2.5','D',2,2.5],['Daily 2 AP 3.0','D',2,3]])
   for(const [hl,half] of [['nothing',0],['half, added',1],['half, same average',2]]){const c={ap,m,half},w=WEAPONS.AS;let s=0,q=0,z=0,a=0,b=0;const N=400000;
    for(let i=0;i<N;i++){const v=cardDmg(c,w,roll(2,13,false));s+=v;q+=v*v;if(v===0)z++;if(v*0.75>=24)a++;if(v*0.75>=50)b++}
    const kit=fr==='E'?{enc:c,nEnc:1}:{enc:{ap:2,m:1.5},nEnc:1,daily:c};
    const A=run({...CAL,...kit},'normal',12000,31),H=run({...CAL,...kit},'hard',12000,33);const sh=fr==='E'?'shareE':'shareD';
    P(`| ${lab} | ${hl} | ${(s/N).toFixed(1)} | ${Math.sqrt(q/N-(s/N)**2).toFixed(1)} | ${(100*z/N).toFixed(0)}% | ${(100*a/N).toFixed(0)}% | ${(100*b/N).toFixed(0)}% | ${A.f('lost')} | ${A.f(sh)} | ${H.f('lost')} | ${H.f(sh)} |`)}
  P('')}
console.log(o.join('\n'));
