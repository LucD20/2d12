// Run with: node tools/tests/run.mjs t768 (build the packs first)
// v0.1.21 (the pack's review): a creature that falls Unconscious while Down and gets back up, at every point of the round, alone, in a squad, first or last in
// the order: never two turns in a round, its AP back once after each turn, and its old place again in the end. Random fights, the same ones each time.
import { orderTable } from "./_order-table.mjs";
const { C, PL, table, order, now, down, up, until, say, done, pause } = await orderTable();
let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const kinds = [
  { A: ["pc", 20], x: ["foe", 18], B: ["pc", 15], y: ["foe", 10], D: ["pc", 5] },
  { A: ["pc", 20], x: ["foe", 18, 0, "x"], x2: ["foe", 18, 0, "x"], B: ["pc", 10], y: ["foe", 9, 0, "y"], y2: ["foe", 9, 0, "y"] }
];
const bad = []; let turns = 0, falls = 0;
for (let g = 0; g < 12; g++) {
  const who = kinds[g % 2], t = await table(who), first = order(t.c), names = Object.keys(who), had = new Map(), out = new Set();
  const start = c => { const k = now(c); turns++; if (had.has(k)) bad.push(`${g}: ${k} twice`); had.set(k, 1); const x = c.combatant; if (C.getAP(x) < 4) bad.push(`${g}: ${k} begins with ${C.getAP(x)} AP`); };
  start(t.c);
  for (let i = 0; i < 16; i++) {
    const n = names[rnd(names.length)];
    if (i < 10 && rnd(3) === 0 && !out.has(n) && out.size < 2) { await down(t[n]); out.add(n); falls++; }
    else if (out.size && (i >= 10 || rnd(2) === 0)) { const o = [...out][0]; await up(t[o]); out.delete(o); }
    await C.setAP(t.c.combatant, rnd(4), "spent"); await t.c.nextTurn(); await pause(5); start(t.c);
  }
  for (const o of out) await up(t[o]);
  for (let i = 0; i < 2 * names.length; i++) await t.c.nextTurn();
  if (names.some(n => PL.homeOf(t[n]) !== null)) bad.push(`${g}: still away: ${names.filter(n => PL.homeOf(t[n]) !== null)}`);
  const sq = s => s.replace(/x2? x2?/, "xs").replace(/y2? y2?/, "ys"); if (sq(order(t.c)) !== sq(first)) bad.push(`${g}: ${order(t.c)} was ${first}`);
}
say("random fights: one turn a round, 4 AP at each start, everyone back in place", bad, []);
console.log(turns > 200 && falls > 15 ? "ok   enough of them" : `BAD  ${turns} turns, ${falls} falls`);
{
  const t = await table(kinds[0]); await down(t.D); say("the last one falls in the first turn", order(t.c), "D A x B y");
  await until(t.c, "D"); await t.c.nextTurn(); await up(t.D); await until(t.c, "y"); await t.c.nextTurn();
  say("back up after its turn: last again, and A begins the round", [order(t.c), now(t.c)], ["A x B y D", "3:A"]);
}
done();
