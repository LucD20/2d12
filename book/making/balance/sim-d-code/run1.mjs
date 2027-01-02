import {avg} from "./sim.mjs";
const n=+process.argv[2]||150000,X=5;
const interp=(ys,ms,m)=>{for(let i=1;i<ys.length;i++){const a=ms[i-1],b=ms[i];if((a>=m&&b<=m))return ys[i-1]+(ys[i]-ys[i-1])*(a-m)/(a-b||1)}return null};
const ys=[0,1,2,3,4,5,7];
for(const [nm,line,o] of [["Easy 2S","SS",{}],["Normal 3S","SSS",{}],["Normal E+S","SE",{}],["Hard 3S+G","GSSS",{}],["Deadly 4S","SSSS",{}],["Normal, cards x1.35","SSS",{cards:1.35}],["Deadly, cards x1.35","SSSS",{cards:1.35}],["Normal, focus .5","SSS",{focus:.5}],["Deadly, focus .5","SSSS",{focus:.5}],["Normal, 4 Longswords","SSS",{ws:['L','L','L','L']}],["Normal, 4 bows","SSS",{ws:['B','B','B','B']}]]){
 const b=avg(line,o,n),dl=avg(line,{...o,arm:{kind:'deal',v:X}},n);
 console.log(`${nm}: loss ${(b.loss/1.82).toFixed(1)}% any Down ${(100*b.any).toFixed(1)}% lose ${(100*b.lose).toFixed(1)}% rounds ${b.round.toFixed(2)} | deal +${X}/round (${dl.offer.toFixed(1)} a fight): loss ${(dl.loss/1.82).toFixed(1)} any ${(100*dl.any).toFixed(1)} lose ${(100*dl.lose).toFixed(1)}; saves ${((b.loss-dl.loss)/dl.offer).toFixed(2)} Health a point`);
 for(const k of ['pool','ally','named','guard','last','big','heal']){const rs=ys.map(y=>y?avg(line,{...o,arm:{kind:k,v:y}},n):b);
  const at5=rs[5],f=m=>{const y=interp(ys,rs.map(r=>r[m]),dl[m]);return y===null?'>'+'7 (<0.7)':(X/y).toFixed(2)};
  console.log(`   ${k.padEnd(6)} 1 kept = loss ${f('loss')}  anyDown ${f('any')}  lose ${f('lose')}   | of 5 offered, used ${(at5.used/at5.offer*100).toFixed(0)}%`);}}
