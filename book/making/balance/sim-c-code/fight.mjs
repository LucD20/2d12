// Part B: fight model (Monte Carlo). 4 PCs (Health 50, Rally Points) vs Standards (Health 50). Modelled, not exact.
import { bestTurn, B, D, CH } from './turn.mjs';
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const xd = n => { let t = 0, r; do { r = 1 + Math.floor(rnd() * n); t += r === n ? n - 1 : r; } while (r === n); return t; };
// Basic Attack, Longsword +2 vs 13 (Ruler's tiers). kind 0 normal, 1 Doomed, 2 one Boon
const T = [[.278, .455, .267, .045], [.52, .39, .09, 0], [.222, .456, .322, .05]];
// Doomed tiers: fitted so the mean is 7.0 (Ruler): .52*3+.39*11+.09*19 = 7.56 -> adjust below
T[1] = [.575, .355, .07, 0];
function ba(kind) { const p = T[kind], u = rnd(); if (u < p[0]) return xd(4); if (u < p[0] + p[1]) return 6 + xd(4) + 2; let d = 9 + xd(6) + xd(6) + 2; if (rnd() < p[3] / p[2]) d += xd(10); return d; }
function enemyAtk() { const u = rnd(); return u < .278 ? 0 : u < .733 ? 1 + xd(10) : 7 + xd(12); }
export function fight(cfg) {
  const { enemies = [50, 50, 50], hand, g = 1, qr = 0.3, share = 1, focus = 0.6, pmove = 0.3, daily = false, hpW = 50, rally = 2 } = cfg;
  const E = enemies.map(h => ({ hp: h, max: h }));
  const P = [0, 1, 2, 3].map(() => ({ hp: hpW, rally, enc: true, day: daily, target: -1, first: true, prevented: 0 }));
  let round = 0, dealt = 0, pcTurns = 0, taken = 0, downs = 0, shield = 0, apSpent = 0;
  const alive = () => E.filter(e => e.hp > 0).length;
  while (alive() > 0 && P.some(p => p.hp > 0) && round < 12) {
    round++;
    const order = [...P.map((p, i) => ['p', i]), ...E.map((e, i) => ['e', i])].sort(() => rnd() - .5);
    for (const [k, i] of order) {
      if (alive() === 0) break;
      if (k === 'e') {
        const e = E[i]; if (e.hp <= 0) continue;
        const n = 2 + (rnd() < .5 ? 1 : 0);
        for (let a = 0; a < n; a++) { const up = P.filter(p => p.hp > 0); if (!up.length) break; const t = up[Math.floor(rnd() * up.length)]; let d = enemyAtk() * 0.87; // 0.87: table friction so a Standard lands about 15 to 17 a turn
          const s = Math.min(shield, d); shield -= s; d -= s; t.hp -= d; taken += d; if (t.hp <= 0) downs++; }
      } else {
        const p = P[i]; if (p.hp <= 0) continue; pcTurns++;
        let ap = 4; if (!p.first && rnd() < qr) ap--; // a Reaction since the last turn
        if (p.hp <= hpW - Math.ceil(hpW / 3) && p.rally > 0 && ap > 0) { ap--; p.rally--; p.hp += Math.ceil(hpW / 3); } // Steel Yourself
        // target
        let move = 0;
        if (p.target < 0 || E[p.target].hp <= 0) { const live = E.map((e, j) => j).filter(j => E[j].hp > 0); let t; if (rnd() < focus) t = live.reduce((a, b) => E[b].hp < E[a].hp ? b : a); else t = live[Math.floor(rnd() * live.length)]; p.target = t; move = rnd() < .5 ? 2 : 1; if (p.first && rnd() < .2) move = 0; }
        else if (rnd() < pmove) move = 1;
        p.first = false;
        const h = hand.filter(c => c.f === 'R' || (c.f === 'E' && p.enc) || (c.f === 'D' && p.day));
        const { pick } = bestTurn(ap, move, h.map(c => ({ c: c.c, v: c.v, strike: c.strike !== false })));
        if (!pick) continue;
        apSpent += pick.mc;
        const hit = raw => { let d = raw * g; const e = E[p.target]; if (e.hp <= 0) { const live = E.filter(x => x.hp > 0); if (!live.length) return; return; } const r = Math.min(d, e.hp); e.hp -= d; dealt += r; };
        if (pick.mc === 2) hit(ba(2));
        h.forEach((c, j) => { if (pick.mask >> j & 1) { apSpent += c.c; if (c.f === 'E') p.enc = false; if (c.f === 'D') p.day = false; const roll = ba(0) * c.v; hit(roll * share); shield += roll * (1 - share) * 0.5 * g; // the part that isn't damage: half becomes Health kept
            if (share < 1) hit(roll * (1 - share) * 0.5); } });
        for (let q = 0; q < pick.k; q++) { apSpent++; hit(ba(q === 0 ? 0 : 1)); }
      }
    }
  }
  return { round, win: alive() === 0, dealt, pcTurns, taken, downs, apSpent };
}
export function run(cfg, n = 4000) {
  let r = 0, r2 = 0, r3 = 0, win = 0, dmg = 0, turns = 0, taken = 0, downs = 0, hist = {};
  for (let i = 0; i < n; i++) { const f = fight(cfg); r += f.round; if (f.round <= 2) r2++; if (f.round <= 3) r3++; win += f.win; dmg += f.dealt; turns += f.pcTurns; taken += f.taken; downs += f.downs; }
  return { rounds: r / n, le2: r2 / n, le3: r3 / n, win: win / n, perTurn: dmg / turns, taken: taken / n / 200, downs: downs / n };
}
