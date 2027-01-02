import {run} from './sim.mjs';
const kit={round:{ap:2,m:1.2},enc:{ap:2,m:1.5},nEnc:1};
for(const [pm,em] of [[1,1],[0.7,0.68],[0.65,0.68],[0.62,0.68],[0.6,0.66],[0.62,0.6]]){
 for(const l of ['easy','normal','hard','deadly']){const A=run({...kit,pcMit:pm,enMit:em},l,20000);
 console.log(pm,em,l,'lost',A.f('lost'),'rounds',A.f('rounds',2),'win',A.f('win',1,100),'downs',A.f('downs',2),'dmg/turn',A.f('dmgTurn'),'std/turn',(A.m('d_standard')/A.m('t_standard')).toFixed(2))}}
