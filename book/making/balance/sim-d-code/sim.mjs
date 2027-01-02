// PC fight sim, D. Arms: one PC each round deals X more, or keeps Y off. See prevention.md for assumptions.
let s0=1;const R=()=>{s0|=0;s0=s0+0x6D2B79F5|0;let t=Math.imul(s0^s0>>>15,1|s0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const seed=x=>{s0=x};
const ex=n=>{let t=0;for(;;){const r=1+Math.floor(R()*n);if(r===n)t+=n-1;else return t+r}},d=n=>1+Math.floor(R()*n);
const N=[.28,.73,.955],D=[.57,.94,.99]; // cumulative T1, T2, T3 (rest: critical)
const tier=o=>{const r=R();return r<o[0]?1:r<o[1]?2:r<o[2]?3:4};
const W={L:[8,11],A:[5,6],B:[3,3]};
const pcHit=(w,o)=>{const t=tier(o);return t===1?d(4):t===2?W[w][0]+ex(4):W[w][1]+ex(6)+ex(6)+(t===4?ex(10):0)};
const eBasic=o=>{const t=tier(o);return t===1?0:t===2?1+ex(10):7+ex(12)+(t===4?ex(10):0)};
const eRound=()=>{const t=tier(N);return t===1?0:t===2?9+ex(10):17+d(12)};
export const HP=45.5,K={S:50,G:24,E:99};
/* o: {ws,cards (multiplier on damage), es (share of enemy attacks that reach), focus (chance an enemy turn aims at the lowest PC), arm:{kind,v}, pcs state, steel} */
export function fight(line,o,pcs=[HP,HP,HP,HP]){
 const ws=o.ws||['L','L','A','B'],f=o.cards??1,es=o.es??.78,foc=o.focus??0,a=o.arm||{kind:'none',v:0},h=pcs.slice(),n=h.length,max=HP;
 const en=[...line].map(t=>({t,h:K[t],once:t==='E'}));let taken=0,round=0,guard=h.map(()=>0),left=0,down=h.map(x=>x<=0),downs=0,used=0,offer=0,rp=0,heal=0,saves=0,lasts=0;
 const ward=1+Math.floor(R()*3); // the named ally (never PC 0, who does the protecting)
 const first=()=>{let b=null;for(const e of en)if(e.h>0&&(!b||e.h<b.h))b=e;return b};
 const hurt=(p,x)=>{if(x<=0)return;let keep=0;
  if(left>0&&p!==0&&h[0]>0&&(a.kind==='takeall'||(a.kind==='takelast'&&x>=h[p])||(a.kind==='bear'&&p===ward)||(a.kind==='bearlast'&&p===ward&&x>=h[p]))){
   const b=a.kind.startsWith('bear'),mine=b?Math.ceil(x/2):x,k=Math.min(3,mine);left=0;used+=k;
   const z=mine-k,r0=Math.min(z,h[0]);taken+=r0;h[0]-=r0;if(h[0]<=1e-9&&!down[0]){h[0]=0;down[0]=true;downs++}
   x=b?x-mine:0;if(x<=0)return}
  if(left>0){const k=a.kind;
   if(k==='pool'){keep=Math.min(x,left);left-=keep}
   else if(k==='hit'||(k==='ally'&&p!==0)||(k==='named'&&p===ward)||(k==='last'&&p!==0&&x>=h[p])||(k==='big'&&p!==0&&x>=11)){keep=Math.min(x,left);left=0;if(k==='last'){lasts++;if(x-keep<h[p])saves++}}
   else if(k==='half'&&p!==0){keep=Math.floor(x/2);left=0}}
  if(guard[p]>0){const g=Math.min(guard[p],x);guard[p]-=g;keep+=g}
  x-=keep;used+=keep;const r=Math.min(x,h[p]);taken+=r;h[p]-=r;if(h[p]<=1e-9){h[p]=0;if(!down[p]){down[p]=true;downs++}}};
 const pturn=p=>{if(h[p]<=0)return;
  if(p===0){if(a.kind==='guard'){guard[ward]=Math.max(guard[ward],a.v);offer+=a.v}
   if(a.kind==='guardself'){guard[0]=Math.max(guard[0],a.v);offer+=a.v}
   if(a.kind==='heal'){let b=-1;for(let i=0;i<n;i++)if(h[i]<max&&(h[i]>0||o.raise)&&(b<0||h[i]<h[b]))b=i;offer+=a.v;if(b>=0){const g=Math.min(a.v,max-h[b]);h[b]+=g;heal+=g;down[b]=false}}
   if(a.kind==='deal'){const e=first();if(e)e.h-=a.v;offer+=a.v}}
  let u=R(),k=u<.87?3:2;
  if(o.steel&&h[p]<max/3&&rpLeft[p]>0){rpLeft[p]--;rp++;const g=Math.min(16,max-h[p]);h[p]+=g;heal+=g;k=Math.min(k,2)+(u<.37?1:0);k=Math.min(3,k)}
  for(let i=0;i<k;i++){const e=first();if(!e)return;e.h-=f*pcHit(ws[p],i?D:N)}};
 const rpLeft=o.rp||h.map(()=>7);
 const eturn=e=>{if(!e||e.h<=0)return;const pick=()=>{if(o.front&&h[ward]>0&&R()<o.front)return ward;let al=[];for(let i=0;i<n;i++)if(h[i]>0)al.push(i);if(!al.length)return -1;if(R()<foc)return al.reduce((b,i)=>h[i]<h[b]?i:b,al[0]);return al[Math.floor(R()*al.length)]};
  let p=pick();if(p<0)return;const at=x=>{if(p>=0&&h[p]<=0)p=pick();if(p>=0&&R()<es)hurt(p,x())};
  if(e.t==='G'){at(()=>eBasic(N));if(R()<.5)at(()=>eBasic(D));return}
  if(e.once){e.once=false;at(eRound);at(eRound)}
  at(eRound);at(()=>eBasic(N));if(R()<.5)at(()=>eBasic(D))};
 const pf=R()<.5;
 while(en.some(e=>e.h>0)&&h.some(x=>x>0)&&round<20){round++;if(['pool','hit','ally','named','last','big','half','takeall','takelast','bear','bearlast'].includes(a.kind)&&h[0]>0){left=a.v;offer+=a.v}
  for(let i=0;i<Math.max(n,en.length);i++){const A=()=>{if(i<n)pturn(i)},B=()=>eturn(en[i]);pf?(A(),B()):(B(),A())}}
 return {loss:taken-heal,any:downs>0?1:0,downs,lose:h.every(x=>x<=0)?1:0,round,used,offer,rp,heal,saves,lasts,h};}
export function avg(line,o,n){seed(7);const s={};for(let i=0;i<n;i++){const r=fight(line,o);for(const k in r)if(k!=='h')s[k]=(s[k]||0)+r[k]/n}return s}
