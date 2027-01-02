// Part A: exact turn calculation, in units of one full Basic Attack (B = 11.19, Longsword, +2 vs 13)
export const B = 11.19, D = 7.0 / 11.19, CH = 12.10 / 11.19; // Doomed BA, Charge's BA (1 Boon)
// best turn: ap = AP in hand, move: 0 none, 1 must Advance (1 AP), 2 may Charge (2 AP, BA w/ Boon, linked: off the Strike counts)
// hand: [{c, v, strike}] cards usable this turn (each once)
export function bestTurn(ap, move, hand) {
  let best = -1, pick = null;
  const n = hand.length;
  const opts = move === 0 ? [[0, 0]] : move === 1 ? [[1, 0]] : [[1, 0], [2, CH]];
  for (const [mc, mv] of opts) {
    if (mc > ap) { if (best < 0) best = 0; continue; }
    for (let mask = 0; mask < (1 << n); mask++) {
      let c = mc, v = mv, s = 0;
      for (let i = 0; i < n; i++) if (mask >> i & 1) { c += hand[i].c; v += hand[i].v; s += hand[i].strike ? 1 : 0; }
      if (c > ap || s > 3) continue;
      let left = ap - c, k = Math.min(left, 3 - s);
      if (k >= 1) v += 1; if (k >= 2) v += D; if (k >= 3) v += D;
      if (v > best) { best = v; pick = { mask, mc, k }; }
    }
  }
  return { v: best, pick };
}
// distribution of turn states
export function states({ qr = 0.3, qs = 0.25, pm = 0.63, pch = 0.4 } = {}) {
  const out = [];
  for (const [r, pr] of [[0, 1 - qr], [1, qr]]) for (const [s, ps] of [[0, 1 - qs], [1, qs]])
    for (const [m, pmv] of [[0, 1 - pm], [1, pm * (1 - pch)], [2, pm * pch]])
      out.push({ ap: 4 - r - s, move: m, p: pr * ps * pmv });
  return out;
}
export function evTurn(hand, o) { let e = 0; for (const s of states(o)) e += s.p * bestTurn(s.ap, s.move, hand).v; return e; }
// value v at cost c such that the card's marginal gain in a turn equals that of a 1 AP card worth v1 (same other hand)
export function parity(c, v1, other = [], o, strike = true) {
  const target = evTurn([...other, { c: 1, v: v1, strike }], o);
  let lo = 0, hi = 8;
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; (evTurn([...other, { c, v: mid, strike }], o) < target) ? lo = mid : hi = mid; }
  return hi;
}
if (process.argv[1].endsWith('turn.mjs')) {
  const f = x => x.toFixed(2);
  console.log('Doomed BA =', f(D), 'B; BA-only turn EV by state assumptions:');
  for (const [name, o] of [['base (react 30%, Steel 25%, move 63%)', {}], ['no reaction, no Steel, move 63%', { qr: 0, qs: 0 }], ['standing always, 4 AP', { qr: 0, qs: 0, pm: 0 }], ['always move, 4AP', { qr: 0, qs: 0, pm: 1, pch: 0 }], ['heavy: react 50%, Steel 30%, move 80%', { qr: .5, qs: .3, pm: .8 }]]) {
    const base = evTurn([], o);
    console.log('\n##', name, ' BA-only turn =', f(base), 'B');
    for (const v1 of [1.1, 1.2, 1.35]) {
      const g1 = evTurn([{ c: 1, v: v1, strike: true }], o) - base;
      const row = [2, 3].map(c => f(parity(c, v1, [], o)));
      const row2 = [1, 2, 3].map(c => f(parity(c, v1, [{ c: 1, v: 1.2, strike: true }], o)));
      const rowNS = [1, 2, 3].map(c => { // non-Strike card value giving same gain as the Strike 1 AP card
        const target = evTurn([{ c: 1, v: v1, strike: true }], o); let lo = 0, hi = 8;
        for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; (evTurn([{ c, v: mid, strike: false }], o) < target) ? lo = mid : hi = mid; } return f(hi); });
      console.log(` 1AP=${v1}: gain/turn ${f(g1)}B (+${(100 * g1 / base).toFixed(0)}%) | parity alone 2AP ${row[0]} 3AP ${row[1]} | beside a 2nd Round card(1.2): 2AP ${row2[1]} 3AP ${row2[2]} | non-Strike parity 1/2/3AP ${rowNS.join(' ')}`);
    }
    // break-even (worth using at all) alone
    const be = [1, 2, 3].map(c => { let lo = 0, hi = 8; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; (evTurn([{ c, v: mid, strike: true }], o) <= base + 1e-9) ? lo = mid : hi = mid; } return f(hi); });
    console.log('  value under which the card is never used (best state):', be.join(' / '), ' | mean opportunity cost (value where avg gain=0 is not defined; see parity)');
    // mean opportunity cost = v - gain, at large v
    const oc = [1, 2, 3].map(c => f(6 - (evTurn([{ c, v: 6, strike: true }], o) - base)));
    const oc2 = [1, 2, 3].map(c => f(6 - (evTurn([{ c: 1, v: 1.2, strike: true }, { c, v: 6, strike: true }], o) - evTurn([{ c: 1, v: 1.2, strike: true }], o))));
    const oc3 = [1, 2, 3].map(c => f(6 - (evTurn([{ c: 1, v: 1.2, strike: true }, { c: 1, v: 1.2, strike: true }, { c, v: 6, strike: true }], o) - evTurn([{ c: 1, v: 1.2, strike: true }, { c: 1, v: 1.2, strike: true }], o))));
    console.log('  what a must-use card displaces (B): no Round card in hand', oc.join(' / '), '| one 1.2 Round card', oc2.join(' / '), '| two', oc3.join(' / '));
  }
}
