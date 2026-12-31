// Run with: node tools/tests/run.mjs t803 (or node tools/tests/t803.mjs)
// v0.1.58, the Grit trial (Lucas, 2026-12-31; book, Chapter 4): the three boxes, their states, healing, the Breaking Point, an NPC that breaks, and the
// bars drawn (healthboxes.mjs, breaking.mjs, healthshape.mjs).
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Hooks ??= { on() {}, once() {} }; globalThis.foundry ??= { utils: {}, applications: { api: {} } };
const X = await import(ROOTURL + "module/healthboxes.mjs"), B = await import(ROOTURL + "module/breaking.mjs"), S = await import(ROOTURL + "module/healthshape.mjs");
let fails = 0; const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const say = (label, got, want) => { const ok = same(got, want); if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}: ${JSON.stringify(got)}${ok ? "" : ` (should be ${JSON.stringify(want)})`}`); };
const dmg = (bodyLethal = 0, mindLethal = 0, bodyNonlethal = 0, mindNonlethal = 0) => ({ bodyLethal, bodyNonlethal, mindLethal, mindNonlethal });
const left = (b, v, r) => { const l = X.boxesLeft(b, v, r), s = X.statesOf(b, v, r); return [l.v, l.g, l.r, ["bloodied", "strained", "down"].filter(k => s[k]).join("+")]; };

console.log("--- the boxes (the book's example: Drak, Vigor 22, Resolve 12, Grit 16)");
const drak = { v: 22, r: 12, g: 16 };
say("26 Vigor damage", left(drak, 26, 0), [0, 12, 12, "bloodied"]);
say("then 14 Resolve damage", left(drak, 26, 14), [0, 10, 0, "bloodied+strained"]);
say("Vigor and Grit gone: the rest lowers Resolve", left(drak, 40, 0), [0, 0, 10, "bloodied"]);
say("all three at 0: Down", left(drak, 50, 0), [0, 0, 0, "bloodied+strained+down"]);

console.log("--- healing: Grit first, then Vigor and Resolve");
const h = X.healBoxes(drak, dmg(26, 14), 13, { toVigor: 5 }), hl = X.leftOf(drak, h.damage);
say("13 healed, 5 of it chosen for Vigor", [hl.v, hl.g, hl.r], [5, 16, 2]);
const past = X.healBoxes(drak, dmg(60), 11), pl = X.leftOf(drak, past.damage);
say("damage past 0 goes first", [past.past, pl.v, pl.g, pl.r], [10, 0, 1, 0]);

console.log("--- every number adds up (20,000 made-up cases)");
let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); }, bad = [];
for (let i = 0; i < 20000; i++) {
  const b = { v: rnd(25), r: rnd(25), g: rnd(20) }, d = dmg(rnd(25), rnd(25), rnd(9), rnd(9)), n = rnd(40), t = o => X.BUCKET_KEYS.reduce((s, k) => s + o[k], 0), pool = b.v + b.r + b.g;
  const was = X.leftOf(b, d), r = X.healBoxes(b, d, n), now = X.leftOf(b, r.damage), ch = X.changeOf(d, r.damage);
  if (was.v + was.g + was.r !== Math.max(0, pool - t(d))) bad.push(["left", b, d]);
  if (t(d) - t(r.damage) !== Math.min(n, t(d)) || r.healed !== Math.min(n, t(d))) bad.push(["healed", b, d, n]);
  if (now.v < was.v || now.g < was.g || now.r < was.r) bad.push(["a box fell", b, d, n]);
  if (now.g < b.g && (now.v > was.v || now.r > was.r)) bad.push(["Grit wasn't first", b, d, n]);
  if (X.BUCKET_KEYS.some(k => r.damage[k] < 0) || X.BUCKET_KEYS.some(k => ch[k] > 0) || -t(ch) !== r.healed) bad.push(["the change shown", b, d, n]);
}
say("cases that don't", bad.slice(0, 3), []);

console.log("--- the Breaking Point");
say("Bloodied, then Bloodied again in the same encounter, then Strained", [B.breakingKinds(["Bloodied"], { cid: "c" }), B.breakingKinds(["Bloodied"], { cid: "c", flag: { combat: "c", kinds: ["bloodied"] } }), B.breakingKinds(["Strained"], { cid: "c", flag: { combat: "c", kinds: ["bloodied"] } })], [["bloodied"], [], ["strained"]]);
say("Down, their own damage, a Minion: none", [{ down: true }, { own: true }, { minion: true }].map(o => B.breakingKinds(["Bloodied"], { cid: "c", ...o }).length), [0, 0, 0]);
const npc = (o = {}) => ({ atZero: true, isMinion: false, lethal: 50, nonlethal: 0, dominant: "Mind", ...o });
say("an NPC breaks: Resolve dominant; Vigor dominant, Nonlethal, a Minion, not Down don't", [{}, { dominant: "Body" }, { lethal: 10, nonlethal: 40 }, { isMinion: true }, { atZero: false }].map(o => B.npcBreaks(npc(o))), [true, false, false, false, false]);

console.log("--- the bars");
const svg = (size, o) => S.shapeSvg(size, 200, { v: 0, vm: 22, g: 10, gm: 16, r: 12, rm: 12, ...o }, { art: S.HEALTH_ART.modern });
for (const size of ["t100", "t50", "sheet", "hud", "row"]) { const d = svg(size), i = d.inner; say(`${size}: drawn whole`, [d.W > 0 && d.H > 0, /NaN|undefined/.test(i), (i.match(/<g\b/g) ?? []).length === (i.match(/<\/g>/g) ?? []).length], [true, false, true]); }
say("no Grit, no Resolve: still whole", /NaN|undefined/.test(svg("hud", { g: 0, gm: 0, r: 0, rm: 0 }).inner), false);
say("read aloud", S.healthWords({ v: 0, vm: 22, g: 10, gm: 16, r: 12, rm: 12 }), "Vigor 0 of 22, Grit 10 of 16, Resolve 12 of 12");
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
