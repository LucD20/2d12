import {run,WEAPONS,K,seed,rnd,roll,baDmg,cardDmg,cardX,dx} from './sim.mjs';
const CAL={pcMit:0.75,enMit:0.6};
const W=WEAPONS,o=[];const P=s=>o.push(s);
// A. exact expectation of one turn, by AP left after moving (3-Strike limit; the card is a Strike, not At-will)
P('## Q1 A. The turn, in Basic Attacks (exact expectations, unlimited target)\n');
P('Break-even m of a Round card against the best plain turn, by AP left after moving. D/U = '+Object.keys(W).map(k=>W[k].name+' '+(W[k].D/W[k].U).toFixed(3)).join(', ')+'.\n');
P('| Card | AP left | Plain turn | Turn with the card | Break-even m (LS / AS / RB) | Gain at m 1.0 | at m 1.2 |');P('|---|---|---|---|---|---|---|');
const plain=(w,a)=>{const n=Math.min(a,3);return n?w.U+(n-1)*w.D:0};
for(const c of [1,2,3])for(const a of [4,3,2,1]){if(c>a)continue;
  const be=Object.keys(W).map(k=>{const w=W[k];const rest=plain(w,Math.min(a-c,2));return((plain(w,a)-rest)/(c*w.U)).toFixed(2)}).join(' / ');
  const w=W.AS;const rest=plain(w,Math.min(a-c,2));const g=m=>((m*c*w.U+rest)/plain(w,a)*100-100).toFixed(0)+'%';
  P(`| ${c} AP | ${a} | ${Math.min(a,3)} BA | card + ${Math.min(a-c,2)} BA | ${be} | ${g(1)} | ${g(1.2)} |`)}
// weighted by the AP distribution from the logs (4: 37%, 3: 46%, 2: 17%)
P('\nWeighted by the AP left in play (4 AP 37%, 3 AP 46%, 2 AP 17%), Arming Sword, card used whenever it can be paid:\n');
P('| Card | m 0.7 | 0.8 | 0.9 | 1.0 | 1.1 | 1.2 | 1.35 | 1.5 |');P('|---|---|---|---|---|---|---|---|---|');
for(const c of [1,2,3]){const w=W.AS;const row=[0.7,0.8,0.9,1,1.1,1.2,1.35,1.5].map(m=>{let a0=0,a1=0;for(const [a,p] of [[4,.37],[3,.46],[2,.17]]){a0+=p*plain(w,a);a1+=p*(c<=a?m*c*w.U+plain(w,Math.min(a-c,2)):plain(w,a))}return(100*a1/a0-100).toFixed(0)+'%'});P(`| ${c} AP | ${row.join(' | ')} |`)}
// B. one turn against a wounded target (overkill), Monte Carlo
P('\n## Q1 B. One turn against a wounded target (Monte Carlo, 200,000 turns a cell, damage that reaches Health, x0.75)\n');
P('The target has H Health left; two fresh Standards stand behind it; a melee PC pays 1 AP half the time to change target. Gain of the turn with the card over the plain turn, Arming Sword, 3 AP left.\n');
function lab(w,ap0,H,card,N){let tot=0;for(let i=0;i<N;i++){let ap=ap0,hp=[H,50,50],t=0,nBA=0,strikes=0,last=-1;
  const tgt=()=>{while(t<3&&hp[t]<=0)t++;return t};
  const apply=(raw)=>{let v=raw*0.75;const f=Math.floor(v);v=f+(rnd()<v-f?1:0);const e=Math.min(v,hp[t]);hp[t]-=e;tot+=e};
  if(card&&ap>=card.ap){tgt();last=t;ap-=card.ap;strikes++;const tier=roll(2,13,false);apply(cardDmg(card,w,tier))}
  while(ap>=1&&strikes<3){tgt();if(t>=3)break;if(last>=0&&last!==t&&w.melee&&rnd()<0.5){ap--;if(ap<1)break}last=t;ap--;strikes++;const tier=roll(2,13,nBA>0);nBA++;apply(baDmg(w,tier))}}
  return tot/N}
seed(99);
P('| Card | m | H 50 | H 20 | H 10 | H 5 |');P('|---|---|---|---|---|---|');
for(const c of [1,2,3])for(const m of [0.7,0.85,1.0,1.2,1.35]){const row=[50,20,10,5].map(H=>{const a=lab(W.AS,3,H,null,200000),b=lab(W.AS,3,H,{ap:c,m},200000);return(100*b/a-100).toFixed(0)+'%'});P(`| ${c} AP | ${m} | ${row.join(' | ')} |`)}
// C. whole fights
P('\n## Q1 C. Whole fights: the card used whenever it can be paid, against never (20,000 fights a cell)\n');
for(const l of ['normal','deadly']){
  const B=run({...CAL},l,20000,3);
  P(`**${l}**. Plain Basic Attacks: damage a PC turn ${B.f('dmgTurn',2)}, rounds ${B.f('rounds',2)}, Health lost ${B.f('lost')}%, fights won ${B.f('win',1,100)}%, PCs Down ${B.f('downs',2)}.\n`);
  P('| Card | m | Damage a PC turn | against plain | Rounds | Health lost % | Won % | Down | Card share % |');P('|---|---|---|---|---|---|---|---|---|');
  for(const c of [1,2,3])for(const m of [0.4,0.5,0.6,0.7,0.8,0.9,1.0,1.1,1.2,1.35,1.5]){
    const A=run({...CAL,round:{ap:c,m},roundPolicy:'always'},l,20000,5);
    P(`| ${c} AP | ${m} | ${A.f('dmgTurn',2)} | ${(100*A.m('dmgTurn')/B.m('dmgTurn')-100).toFixed(1)}% | ${A.f('rounds',2)} | ${A.f('lost')} | ${A.f('win',1,100)} | ${A.f('downs',2)} | ${A.f('shareR')} |`)}
  P('')}
console.log(o.join('\n'));
