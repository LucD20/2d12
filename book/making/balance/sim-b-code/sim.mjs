// simB: an independent fight simulator for 2d12, written from book/rules-src alone.
export function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R=mulberry(1);
export function seed(s){R=mulberry(s)}
export function rnd(){return R()}
const d=n=>1+Math.floor(R()*n);
function d12x(){let f=d(12);const first=f;let t=0;while(f===12){t+=11;f=d(12)}return[first,t+f]}
export function dx(n){let f=d(n),t=0;while(f===n){t+=n-1;f=d(n)}return t+f}
// returns 1,2,3 or 4 (Critical)
export function roll(mod,dc,doomed){
  if(doomed){const a=d12x()[1],b=d12x()[1],c=d12x()[1];const tot=a+b+c-Math.max(a,b,c)+mod;
    if(tot>=dc+20)return 4;return tot<dc?1:tot<=dc+6?2:3}
  const a=d12x(),b=d12x();const tot=a[1]+b[1]+mod;let tier=tot<dc?1:tot<=dc+6?2:3;
  if(a[0]===b[0]){if(tier===3)return 4;tier++}
  if(tot>=dc+20)return 4;return tier}
export const WEAPONS={
  LS:{name:'Longsword',t2:[6,4],t3:[9,6],melee:true},
  AS:{name:'Arming Sword',t2:[3,4],t3:[4,6],melee:true},
  RB:{name:'Recurve Bow',t2:[1,4],t3:[1,6],melee:false}};
const MOD=2,DC=13;
export function baDmg(w,tier){
  if(tier===1)return dx(4);
  if(tier===2)return w.t2[0]+dx(w.t2[1])+MOD;
  let v=w.t3[0]+dx(w.t3[1])+dx(w.t3[1])+MOD;if(tier===4)v+=dx(10);return v}
// constants by Monte Carlo (checked against book/making/numbers.md in verify.mjs)
export const K={};
(function(){seed(12345);const N=3e6;let c=[0,0,0,0,0],cd=[0,0,0,0,0];
  for(let i=0;i<N;i++){c[roll(MOD,DC,false)]++;cd[roll(MOD,DC,true)]++}
  K.p=[0,c[1]/N,c[2]/N,(c[3]+c[4])/N];K.pcrit=c[4]/N;K.pd=[0,cd[1]/N,cd[2]/N,(cd[3]+cd[4])/N];
  for(const k in WEAPONS){const w=WEAPONS[k];let s=0,sd=0;const M=1.5e6;
    for(let i=0;i<M;i++){s+=baDmg(w,roll(MOD,DC,false));sd+=baDmg(w,roll(MOD,DC,true))}
    w.U=s/M;w.D=sd/M}
})();
export const RATIO=1.6;
// a card: {ap,m,half:0 none|1 half on Tier 1 added|2 half on Tier 1, same mean}
export function cardX(card,w){const p=K.p;const base=card.m*card.ap*w.U;
  if(card.half===2)return base/(0.5*p[1]+p[2]+RATIO*p[3]);
  return base/(p[2]+RATIO*p[3])}
export function cardMean(card,w){const p=K.p;const x=cardX(card,w);return x*((card.half?0.5*p[1]:0)+p[2]+RATIO*p[3])}
export function cardDmg(card,w,tier){const x=cardX(card,w),u=0.75+0.5*R();
  if(tier===1)return card.half?0.5*x*u:0;return tier===2?x*u:RATIO*x*u}
function sround(v){const f=Math.floor(v);return f+(R()<v-f?1:0)}
const RANKS={
  minion:{hp:0,ticks:3,ap:3,b2:()=>d(10),b3:()=>1+d(12),ra:null},
  grunt:{hp:24,ticks:0,ap:3,b2:()=>d(10),b3:()=>1+d(12),ra:[11.5,18]},
  standard:{hp:50,ticks:0,ap:4,b2:()=>1+dx(10),b3:()=>7+dx(12),ra:[15,23.5]},
  elite:{hp:99,ticks:0,ap:4,b2:()=>1+dx(10),b3:()=>7+dx(12),ra:[15,23.5],enc:true}};
export const LINEUPS={
  easy:{score:19,list:['standard','standard']},
  normal:{score:38,list:['standard','standard','standard']},
  normalE:{score:44,list:['elite','standard']},
  normalG:{score:36,list:['standard','standard','grunt','grunt']},
  hard:{score:48,list:['standard','standard','standard','grunt']},
  deadly:{score:63,list:['standard','standard','standard','standard']},
  deadlyM:{score:62,list:['elite','grunt','grunt','minion','minion','minion']},
  deadly2E:{score:75,list:['elite','elite']}};
export const DEF={
  party:['LS','AS','RB','AS'],pcHP:45,rally:6,rallyAt:15,
  pcMove:[0.37,0.46,0.17],enMove:[0.25,0.55,0.20],
  pcMit:1,enMit:1,pcFocus:true,enFocus:false,switchCost:0.5,
  round:null,roundPolicy:'ev',enc:null,nEnc:0,encHold:1,daily:null,smartBig:true,strikeCard:true};
function moveAP(dist){const r=R();return r<dist[0]?0:r<dist[0]+dist[1]?1:2}
export function newParty(cfg){return cfg.party.map((k,i)=>({i,w:WEAPONS[k],hp:cfg.pcHP,rp:cfg.rally,alive:true,daily:cfg.daily?1:0}))}
function newStats(){return{rounds:0,win:0,lost:0,downs:0,pcTurns:0,enTurns:{},enDmg:{},
  eff:{B:0,R:0,E:0,D:0},over:{B:0,R:0,E:0,D:0},uses:{B:0,R:0,E:0,D:0},dead:{B:0,R:0,E:0,D:0},
  turnE:0,nTurnE:0,turnD:0,nTurnD:0,turnO:0,nTurnO:0,firstEround:0,killsE:0,killsD:0}}
// one fight. party persists (hp, rp, daily). useDaily: may the Daily be used in this fight.
export function fight(cfg,lineup,party,useDaily){
  const S=newStats();
  const en=lineup.map((r,i)=>{const k=RANKS[r];return{i,rank:r,k,hp:k.hp,max:k.hp,ticks:k.ticks,alive:true,enc:!!k.enc}});
  for(const p of party){p.enc=cfg.nEnc;p.last=null}
  const ehp=e=>e.k.ticks?e.ticks*5:e.hp;
  // Initiative: a zipper
  const ini=()=>d12x()[1]+d12x()[1]+1;
  const pcs=party.filter(p=>p.alive).map(p=>({t:'p',c:[p],v:ini()})).sort((a,b)=>b.v-a.v);
  const units=[];let sq=null;
  for(const e of en){if(e.rank==='minion'){if(sq&&sq.c.length<2){sq.c.push(e);sq=null}else{sq={t:'e',c:[e],v:ini()};units.push(sq)}}else units.push({t:'e',c:[e],v:ini()})}
  units.sort((a,b)=>b.v-a.v);
  const first=(pcs.length&&units.length&&units[0].v>pcs[0].v)?units:pcs,second=first===pcs?units:pcs;
  const order=[];for(let i=0;i<Math.max(first.length,second.length);i++){if(first[i])order.push(first[i]);if(second[i])order.push(second[i])}
  let enAlive=en.length,pcAlive=party.filter(p=>p.alive).length;
  const living=()=>en.filter(e=>e.alive);
  function pickTarget(pc,big,x){
    const L=living();if(!L.length)return null;let t;
    if(cfg.pcFocus){t=L[0];for(const e of L)if(ehp(e)<ehp(t))t=e}
    else{t=(pc.assigned&&pc.assigned.alive)?pc.assigned:L[pc.i%L.length];pc.assigned=t}
    if(big&&cfg.smartBig&&ehp(t)<x*cfg.pcMit){for(const e of L)if(ehp(e)>ehp(t))t=e}
    return t}
  function hit(pc,src,tier,raw,T){
    S.uses[src]++;if(tier===1)S.dead[src]++;
    let eff=0,over=0;
    if(T.k.ticks){let n=raw>0?Math.min(tier,3):0;const rem=Math.min(n,T.ticks);T.ticks-=rem;eff=rem*5;over=(n-rem)*5;if(T.ticks<=0)T.alive=false}
    else{const dmg=sround(raw*cfg.pcMit);eff=Math.min(dmg,T.hp);over=dmg-eff;T.hp-=eff;if(T.hp<=0)T.alive=false}
    S.eff[src]+=eff;S.over[src]+=over;
    if(!T.alive){enAlive--;if(src==='E')S.killsE++;if(src==='D')S.killsD++}
    return eff}
  function pcTurn(pc){
    S.pcTurns++;let ap=4-moveAP(cfg.pcMove);
    if(pc.hp<=cfg.rallyAt&&pc.rp>0&&ap>=1){ap--;pc.rp--;pc.hp=Math.min(cfg.pcHP,pc.hp+Math.ceil(cfg.pcHP/3))}
    const w=pc.w,sp=[];
    if(cfg.daily&&pc.daily>0&&useDaily)sp.push({s:'D',c:cfg.daily});
    if(cfg.enc&&S.rounds>=cfg.encHold)for(let i=0;i<pc.enc;i++)sp.push({s:'E',c:cfg.enc});
    const rAff=cfg.round&&cfg.roundPolicy!=='never'&&cfg.round.ap<=ap;
    if(cfg.round&&cfg.roundPolicy!=='never')sp.push({s:'R',c:cfg.round});
    let best=null,bestEv=-1;const n=sp.length;
    for(let mask=0;mask<(1<<n);mask++){let cost=0,cnt=0,ev=0,hasR=false;
      for(let j=0;j<n;j++)if(mask>>j&1){cost+=sp[j].c.ap;cnt++;ev+=cardMean(sp[j].c,w);if(sp[j].s==='R')hasR=true}
      if(cost>ap)continue;if(cfg.strikeCard&&cnt>3)continue;
      if(cfg.roundPolicy==='always'&&rAff&&!hasR)continue;
      const nb=Math.max(0,Math.min(ap-cost,cfg.strikeCard?3-cnt:3));
      if(nb>0)ev+=w.U+(nb-1)*w.D;ev+=cnt*1e-6;
      if(ev>bestEv){bestEv=ev;best={mask,nb}}}
    let last=null,tdmg=0,usedE=false,usedD=false;
    const acts=[];for(let j=0;j<n;j++)if(best.mask>>j&1)acts.push(sp[j]);
    acts.sort((a,b)=>cardMean(b.c,w)-cardMean(a.c,w));
    for(let j=0;j<best.nb;j++)acts.push({s:'B'});
    let nBA=0;
    for(const a of acts){if(enAlive<=0)break;
      const cost=a.s==='B'?1:a.c.ap;if(ap<cost)continue;
      const big=a.s==='E'||a.s==='D';
      const T=pickTarget(pc,big,big?cardX(a.c,w):0);
      if(last&&last!==T&&w.melee&&R()<cfg.switchCost){ap--;if(ap<cost)continue}
      ap-=cost;last=T;
      if(a.s==='B'){const tier=roll(MOD,DC,nBA>0);nBA++;tdmg+=hit(pc,'B',tier,baDmg(w,tier),T)}
      else{const tier=roll(MOD,DC,false);tdmg+=hit(pc,a.s,tier,cardDmg(a.c,w,tier),T);
        if(a.s==='E'){pc.enc--;usedE=true;if(!S.firstEround)S.firstEround=S.rounds}
        if(a.s==='D'){pc.daily--;usedD=true}}}
    if(usedD){S.turnD+=tdmg;S.nTurnD++}else if(usedE){S.turnE+=tdmg;S.nTurnE++}else{S.turnO+=tdmg;S.nTurnO++}}
  function dmgPC(e,raw){
    const L=party.filter(p=>p.alive);if(!L.length)return;let t;
    if(cfg.enFocus){t=L[0];for(const p of L)if(p.hp<t.hp)t=p}
    else{t=(e.tgt&&e.tgt.alive)?e.tgt:L[Math.floor(R()*L.length)];e.tgt=t}
    return dmgTo(e,t,raw)}
  function dmgTo(e,t,raw){const dmg=sround(raw*cfg.enMit);const eff=Math.min(dmg,t.hp);t.hp-=eff;S.lost+=eff;S.enDmg[e.rank]=(S.enDmg[e.rank]||0)+eff;
    if(t.hp<=0){t.alive=false;S.downs++;pcAlive--}}
  function enTurn(e){
    S.enTurns[e.rank]=(S.enTurns[e.rank]||0)+1;let ap=e.k.ap-moveAP(cfg.enMove),strikes=0,nB=0;e.tgt=null;
    if(e.enc&&ap>=2&&pcAlive>0){e.enc=false;ap-=2;strikes++;
      const L=party.filter(p=>p.alive);for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
      for(const t of L.slice(0,2)){const tier=roll(MOD,DC,false);if(tier>1)dmgTo(e,t,(tier===2?15:23.5)*(0.75+0.5*R()))}}
    if(e.k.ra&&ap>=2&&pcAlive>0){ap-=2;strikes++;const tier=roll(MOD,DC,false);if(tier>1)dmgPC(e,(tier===2?e.k.ra[0]:e.k.ra[1])*(0.75+0.5*R()))}
    while(ap>=1&&strikes<3&&pcAlive>0){ap--;strikes++;const tier=roll(MOD,DC,nB>0);nB++;if(tier>1)dmgPC(e,tier===2?e.k.b2():e.k.b3())}}
  outer:for(let r=1;r<=15;r++){S.rounds=r;
    for(const u of order)for(const c of u.c){if(!c.alive)continue;
      if(u.t==='p')pcTurn(c);else enTurn(c);
      if(enAlive<=0){S.win=1;break outer}if(pcAlive<=0)break outer}}
  return S}
export function between(cfg,party){for(const p of party){const heal=Math.ceil(cfg.pcHP/3);
  while(p.rp>0&&p.hp<=cfg.pcHP-heal){p.rp--;p.hp+=heal}if(p.hp>0)p.alive=true}}
// accumulate means and standard errors
export class Acc{constructor(){this.n=0;this.s={};this.q={}}
  add(o){this.n++;for(const k in o){const v=o[k];if(!Number.isFinite(v))continue;this.s[k]=(this.s[k]||0)+v;this.q[k]=(this.q[k]||0)+v*v}}
  m(k){return(this.s[k]||0)/this.n}
  se(k){const m=this.m(k);return Math.sqrt(Math.max(0,(this.q[k]||0)/this.n-m*m)/this.n)}
  f(k,dg=1,mul=1){return(this.m(k)*mul).toFixed(dg)+' ±'+(this.se(k)*mul).toFixed(dg)}}
export function flat(S,cfg){const tot=S.eff.B+S.eff.R+S.eff.E+S.eff.D;const o={rounds:S.rounds,win:S.win,lost:100*S.lost/(cfg.pcHP*cfg.party.length),downs:S.downs,
  dmgTurn:tot/S.pcTurns,tot,effE:S.eff.E,effD:S.eff.D,effR:S.eff.R,effB:S.eff.B,shareE:tot?100*S.eff.E/tot:0,shareD:tot?100*S.eff.D/tot:0,shareR:tot?100*S.eff.R/tot:0,
  overE:S.over.E,overD:S.over.D,usesE:S.uses.E,usesD:S.uses.D,usesR:S.uses.R,deadE:S.dead.E,deadD:S.dead.D,killsE:S.killsE,killsD:S.killsD,pcTurns:S.pcTurns,
  turnE:S.turnE,nTurnE:S.nTurnE,turnD:S.turnD,nTurnD:S.nTurnD,turnO:S.turnO,nTurnO:S.nTurnO,firstE:S.firstEround||NaN};
  for(const r in S.enTurns){o['t_'+r]=S.enTurns[r];o['d_'+r]=S.enDmg[r]||0}return o}
export function run(cfg0,lineupName,N,sd=1,useDaily=true){const cfg={...DEF,...cfg0};seed(sd*7919+17);const A=new Acc();
  for(let i=0;i<N;i++){const party=newParty(cfg);A.add(flat(fight(cfg,LINEUPS[lineupName].list,party,useDaily),cfg))}return A}
