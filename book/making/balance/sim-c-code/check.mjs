import { run } from './fight.mjs';
const f = x => x.toFixed(2);
const show = (name, cfg) => { const r = run(cfg); console.log(name.padEnd(58), 'rounds', f(r.rounds), ' <=2:', (100 * r.le2).toFixed(0) + '%', ' <=3:', (100 * r.le3).toFixed(0) + '%', ' dmg/turn', f(r.perTurn), ' taken', (100 * r.taken).toFixed(0) + '%', ' downs', f(r.downs), 'win', f(r.win)); return r; };
const R = (c, v) => ({ f: 'R', c, v }), E = (c, v) => ({ f: 'E', c, v }), Dy = (c, v) => ({ f: 'D', c, v });
for (const g of [1, .75, .6, .5]) { show(`g=${g} BA only`, { hand: [], g }); show(`g=${g} 2 Round 1.2 + Enc 1.5`, { hand: [R(1, 1.2), R(1, 1.2), E(1, 1.5)], g }); }
