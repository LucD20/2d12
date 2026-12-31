// Run with: node tools/tests/run.mjs t812 (or node tools/tests/t812.mjs)
// v0.1.77 (Lucas, 2026-12-31): Exhausted lowers Grit, never Vigor or Resolve; the Breaking Point's symbol stays broken until the encounter ends, and an
// undo gives it back (healthboxes.mjs, breaking.mjs, healthshape.mjs).
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Hooks ??= { on() {}, once() {} }; globalThis.foundry ??= { utils: {}, applications: { api: {} } };
const X = await import(ROOTURL + "module/healthboxes.mjs"), B = await import(ROOTURL + "module/breaking.mjs"), S = await import(ROOTURL + "module/healthshape.mjs");
let fails = 0;
const say = (label, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}: ${JSON.stringify(got)}${ok ? "" : ` (should be ${JSON.stringify(want)})`}`); };
const dmg = (v, r) => ({ bodyLethal: v, bodyNonlethal: 0, mindLethal: r, mindNonlethal: 0 }), all = l => [l.v, l.g, l.r];

console.log("--- Exhausted: Drak, Vigor 22, Resolve 12, Grit 16");
const drak = { v: 22, r: 12, g: 16 };
const after = (v, r, n) => { const g = X.gritWith(16, n); return all(X.leftOf({ ...drak, g }, X.gritLowered(drak, dmg(v, r), g))); };
say("the full Grit at Exhausted 1, 2, 5, 6", [1, 2, 5, 6].map(n => X.gritWith(16, n)), [13, 10, 1, 0]);
say("unhurt, Exhausted 1", after(0, 0, 1), [22, 13, 12]);
say("10 Grit left, Exhausted 2: 4 left", after(28, 0, 2), [0, 4, 12]);
say("2 Grit left, Exhausted 1: 0 left, and Resolve stays", after(36, 0, 1), [0, 0, 12]);
say("Unconscious at no full Grit; not a Minion, nor a creature with no Grit that isn't Exhausted", [{ grit: 1, exhaustedNow: 5 }, { grit: 0, exhaustedNow: 6 }, { grit: 0, exhaustedNow: 6, isMinion: true }, { grit: 0, exhaustedNow: 0 }].map(X.exhaustedOut), [false, true, false, false]);
let seed = 11, bad = []; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
for (let i = 0; i < 20000; i++) {
  const b = { v: rnd(25), r: rnd(25), g: rnd(20) }, d = dmg(rnd(35), rnd(35)), g = X.gritWith(b.g, 1 + rnd(7)), was = X.leftOf(b, d), now = X.leftOf({ ...b, g }, X.gritLowered(b, d, g));
  if (now.v !== was.v || now.r !== was.r || now.g !== Math.max(0, was.g - (b.g - g))) bad.push([b, d, g, all(was), all(now)]);
}
say("20,000 made-up cases: Grit falls by as much, never under 0; Vigor and Resolve stay", bad.slice(0, 2), []);

console.log("--- the Breaking Point's record");
const one = B.breakingWrote(null, "c", ["Bloodied"], ["bloodied"]), two = B.breakingWrote(one, "c", ["Bloodied"], []);
say("the first, then a second time", [one.kinds, two.kinds], [["bloodied"], ["bloodied", "-bloodied"]]);
say("the second undone: the first stays; both undone: none", [B.breakingUndone(two, "c", ["bloodied"]).kinds, B.breakingUndone(one, "c", ["bloodied"]).kinds], [["bloodied"], []]);
const own = B.breakingWrote(null, "c", ["Bloodied"], []);
say("a time that didn't count isn't the first", [own.kinds, B.breakingKinds(["Bloodied"], { cid: "c", flag: own })], [["-bloodied"], ["bloodied"]]);
say("another encounter starts anew", B.breakingWrote(two, "d", ["Strained"], ["strained"]), { combat: "d", kinds: ["strained"], at: [] });

console.log("--- its own damage only puts it off (Lucas: \"so you cant cheese it by damaging yourself\")");
const put = B.breakingWrote(null, "c", ["Strained"], [], { own: true }), late = o => B.breakingLate({ now: { strained: true }, hit: { r: 3 }, flag: put, cid: "c", ...o });
say("Strained by its own damage, then 3 Resolve damage", [put.kinds, late({})], [["?strained"], ["strained"]]);
say("not: Vigor damage; its own again; the hit takes it Down; healed first; another encounter", [{ hit: { v: 3 } }, { own: true }, { down: true }, { now: {} }, { cid: "d" }].map(o => late(o).length), [0, 0, 0, 0, 0]);
const set = B.breakingWrote(put, "c", [], [], { late: ["strained"], before: 20 });
say("then not again", [set.kinds, late({ flag: set }).length, B.breakingKinds(["Strained"], { cid: "c", flag: set }).length], [["?strained", "strained"], 0, 0]);
say("that hit undone: put off again; a smaller undo: no", [B.breakingUndone(set, "c", [], 20).kinds, B.breakingUndone(set, "c", [], 22).kinds], [["?strained"], ["?strained", "strained"]]);
say("the line", B.breakingText("Lana", [], ["strained"]).replace(/<[^>]+>/g, ""), "Lana is hurt again after becoming Strained by their own damage: a Breaking Point. Once the whole Action is resolved:");

console.log("--- Strained: an Action you spend Surge on costs 1 more, once");
const M = await import(ROOTURL + "module/magic.mjs"), elig = { spellRanks: { paths: [{ key: "fire", label: "Fire", rank: 1 }], schools: [{ key: "evocation", label: "Evocation", rank: 1 }] }, actorRanks: { paths: { fire: 3 }, schools: { evocation: 3 } }, pathSlots: 2, schoolSlots: 2 };
const ov = (o, picks = {}) => { const r = M.overcastState({ school: ["carry", "echo"], path: [] }, elig, { surgeHave: 2, ...picks, ...o }); return [r.totalSurge, r.rows.find(x => x.id === "echo")?.why ?? ""]; };
say("a spell with no cost: 0; with Carry 1, Strained 2; its own cost 2 (Strained's in it) and Carry: 3", [ov({}), ov({}, { pickedSchool: ["carry"] }), ov({ strained: true }), ov({ strained: true }, { pickedSchool: ["carry"] }), ov({ strained: true, baseSurge: 2, surgeHave: 9 }, { pickedSchool: ["carry"] })], [[0, ""], [1, ""], [0, ""], [2, "Needs 1 Surge"], [3, ""]]);
say("with 1 Surge, a stretch needs 2 while Strained", ov({ strained: true, surgeHave: 1 }), [0, "Needs 2 Surge"]);

console.log("--- the symbols");
const halves = (h, z = "sheet") => ["v", "r"].map(k => new RegExp(`id="hs\\d+b${k}a"`).test(S.shapeSvg(z, 239, { v: 22, vm: 22, g: 16, gm: 16, r: 12, rm: 12, ...h }, { art: S.HEALTH_ART.modern }).inner));
say("broken: none; Vigor at 0; Vigor healed after its Breaking Point; both had", [{}, { v: 0 }, { v: 9, bv: 1 }, { bv: 1, br: 1 }].map(h => halves(h)), [[false, false], [true, false], [true, false], [true, true]]);
const sys = { bdt: 22, mdt: 12, grit: 16, vigorLeft: 9, gritLeft: 16, resolveLeft: 12, parent: { flags: { twod12: { breakingPoint: two } } } };
const inFight = id => { globalThis.game = { combat: id ? { id } : null }; const h = S.healthOfSys(sys); return [h.bv, h.br]; };
say("in that encounter, in another, after it", ["c", "d", null].map(inFight), [[1, 0], [0, 0], [0, 0]]);
const dh = (inFight("c"), S.healthHtml("sheet", S.healthOfSys(sys)).match(/data-h="([^"]*)"/)[1]);
say("the element carries it", dh, "9 22 16 16 12 12 0 1 0");
console.log(fails ? `${fails} FAILED` : "all right");
process.exitCode = fails ? 1 : 0;
