import {run} from './sim.mjs';
for(const [pm,em] of [[0.75,0.68],[0.75,0.6],[0.75,0.5]]){
 for(const l of ['easy','normalG','normal','normalE','hard','deadly','deadlyM','deadly2E']){const A=run({pcMit:pm,enMit:em},l,20000);
 console.log(pm,em,l,'lost',A.f('lost'),'rounds',A.f('rounds',2),'win',A.f('win',1,100),'downs',A.f('downs',2),'dmg/turn',A.f('dmgTurn'),'std/turn',(A.m('d_standard')/A.m('t_standard')).toFixed(2),'elite',(A.m('d_elite')/A.m('t_elite')).toFixed(2),'grunt',(A.m('d_grunt')/A.m('t_grunt')).toFixed(2),'minion',(A.m('d_minion')/A.m('t_minion')).toFixed(2))}}
