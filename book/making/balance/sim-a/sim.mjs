import { rollOdds } from "../../../ruler/exact/roll.mjs";
const R=Math.random, N=rollOdds({mod:2,dc:13}), D=rollOdds({mod:2,dc:13,doomed:true});
const d=n=>{let t=0;for(;;){const r=1+Math.floor(R()*n);if(r===n){t+=n-1;}else return t+r;}};
const W={L:{b2:8,b3:11},A:{b2:5,b3:6},R:{b2:3,b3:3}};
export function strike(w,o){const r=R();let t=r<o.t1?1:r<o.t1+o.t2?2:3;let c=t===3&&R()<o.crit/o.t3;
 return {t,x:t===1?d(4):t===2?W[w].b2+d(4):W[w].b3+d(6)+d(6)+(c?d(10):0)};}
export const U={};for(const w of 'LAR'){let s=0,s2=0;const n=6e5;for(let i=0;i<n;i++){s+=strike(w,N).x;s2+=strike(w,D).x;}U[w]=[s/n,s2/n];}
// a card of k AP at multiple m: fixed+dice by tier, T1 share q of T2, T3=1.6*T2, spread +-25%
export function card(w,k,m,q=0.2){const mean=m*k*U[w][0];const b=mean/(N.t1*q+N.t2+N.t3*1.6);const r=R();const t=r<N.t1?1:r<N.t1+N.t2?2:3;
 return {t,x:b*(t===1?q:t===2?1:1.6)*(0.75+0.5*((R()+R())/2)*1)};}
const LINE={easy:['S','S'],normal:['S','S','S'],hard:['S','S','S','G'],deadly:['S','S','S','S'],elite:['E','S'],minor:['S','G','G','M','M','M']};
const HP={S:50,G:24,E:99,M:3},DMG={S:17,G:8.5,E:17,M:7};
/* plan: cfg.round=[k,m]|null, cfg.enc=[[k,m],...], cfg.daily=[k,m]|null */
export function fight(line,cfg,opt={}){
 const ws=opt.ws||['L','L','A','R'];const f=opt.fr??1;
 const pcs=ws.map(w=>({w,h:45.5,enc:(cfg.enc||[]).slice(),day:cfg.daily&&opt.day!==false?cfg.daily:null,dealt:0,ed:0,dd:0}));
 const en=LINE[line].map(t=>({t,h:HP[t],once:t==='E'}));let taken=0,round=0,over=0;
 const hit=(p,r,kind)=>{const e=en.filter(e=>e.h>0).sort((a,b)=>a.h-b.h)[0];if(!e)return;
  let x=e.t==='M'?r.t:r.x*f;const real=Math.min(x,e.h);e.h-=x;if(e.t!=='M'){p.dealt+=real;over+=x-real;if(kind==='e')p.ed+=real;if(kind==='d')p.dd+=real;}};
 const pturn=p=>{if(p.h<=0)return;let u=R();let ap=u<.37?4:u<.87?3:2;let st=0,ba=0;
  const big=()=>{const e=en.filter(e=>e.h>0).sort((a,b)=>a.h-b.h)[0];return e?(e.t==='M'?0:e.h):0;};
  const use=(c,kind)=>{ap-=c[0];st++;hit(p,card(p.w,c[0],c[1],opt.q),kind);};
  const ok=c=>c&&c[0]<=ap&&st<3;const thr=c=>opt.hold?Math.min(.6*c[1]*c[0]*U[p.w][0]*f,40):0;
  if(ok(p.day)&&big()>thr(p.day)){use(p.day,'d');p.day=null;}
  else if(p.enc.length&&ok(p.enc[0])&&big()>thr(p.enc[0]))use(p.enc.shift(),'e');
  for(const c of cfg.rounds||[])if(ok(c))use(c,'r');
  while(ap>0&&st<3){ap--;st++;hit(p,strike(p.w,ba++?D:N),'b');}};
 const eturn=e=>{if(!e||e.h<=0)return;const al=pcs.filter(p=>p.h>0);if(!al.length)return;let x=DMG[e.t]*(0.5+R())*(opt.es??1);if(e.once){x+=17;e.once=false;}
  const p=al[Math.floor(R()*al.length)];taken+=Math.min(x,p.h);p.h-=x;};
 const pf=R()<.5;
 while(en.some(e=>e.h>0)&&pcs.some(p=>p.h>0)&&round<15){round++;const n=Math.max(4,en.length);
  for(let i=0;i<n;i++){const a=()=>pcs[i]&&pturn(pcs[i]),b=()=>eturn(en[i]);pf?(a(),b()):(b(),a());}}
 const tot=pcs.reduce((s,p)=>s+p.dealt,0);
 return {loss:100*taken/182,round,down:pcs.filter(p=>p.h<=0).length,wipe:pcs.every(p=>p.h<=0)?1:0,es:100*pcs.reduce((s,p)=>s+p.ed,0)/tot,ds:100*pcs.reduce((s,p)=>s+p.dd,0)/tot,turn:tot/(round*4)};}
export function avg(line,cfg,opt,n=12000){const s={};let l2=0;for(let i=0;i<n;i++){const r=fight(line,cfg,opt);for(const k in r)s[k]=(s[k]||0)+r[k]/n;l2+=r.loss**2/n;}s.se=Math.sqrt((l2-s.loss**2)/n);return s;}
