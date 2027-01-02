import {K,WEAPONS,roll,seed,run,DEF,LINEUPS} from './sim.mjs';
console.log('tiers normal',K.p.map(x=>(100*x).toFixed(1)),'crit 1 in',(1/K.pcrit).toFixed(1),'doomed',K.pd.map(x=>(100*x).toFixed(1)));
for(const k in WEAPONS)console.log(k,'BA',WEAPONS[k].U.toFixed(2),'doomed',WEAPONS[k].D.toFixed(2),'3 BA',(WEAPONS[k].U+2*WEAPONS[k].D).toFixed(2));
seed(5);let c=[0,0,0,0,0];for(let i=0;i<2e6;i++)c[roll(1,13,false)]++;console.log('save +1 (reversed)',c.map(x=>(x/2e4).toFixed(1)));
// raw model, no mitigation
for(const l of ['easy','normal','hard','deadly']){const A=run({},l,20000);
 console.log(l,'raw: lost',A.f('lost'),'rounds',A.f('rounds',2),'win',A.f('win',1,100),'dmg/turn',A.f('dmgTurn'),'std dmg/turn',(A.m('d_standard')/A.m('t_standard')).toFixed(2))}
