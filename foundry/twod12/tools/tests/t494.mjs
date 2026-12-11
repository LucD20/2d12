// Run with: node tools/tests/run.mjs (or node tools/tests/t494.mjs)
// v0.0.738 (the engine, Stage 2: sparse rules): an item stores only what differs from its kind's defaults (fxrules.mjs sparseRule, sparseEnds,
// sparseLifecycle; the packs and the editor's save write them). Every rule, Ends and Lifecycle of the compendium (items, NPCs' and PCs' items) reads
// back the same through normRule / normEnds / normLifecycle, none is kept whole, and the packs shrink (bytes printed).
globalThis.foundry ??= { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const F = await import(ROOTURL + "module/fxrules.mjs");
const C = await import(ROOTURL + "tools/content.mjs");
const bad = [];
const check = (label, ok, why = []) => { console.log(`${label}:`, ok, why.length ? `(${why.slice(0, 5).join("; ")})` : ""); if (!ok) bad.push(label); };
const items = [...C.docs, ...[...C.actors, ...C.pcs].flatMap(a => a.items ?? [])];
let rules = 0, before = 0, after = 0;
const noId = new Set(), notBack = [], whole = [], endsBad = [], lcBad = [];
for (const d of items) {
  const s = d.system ?? {};
  for (const r of s.rules ?? []) {
    rules++;
    const sp = F.sparseRule(r), n = F.normRule(r);
    if (!F.sameData({ ...F.normRule(sp), id: n.id }, n)) notBack.push(`${d.name} ${r.id}`);
    if (!r.id) noId.add(d.name);
    if (F.sameData(sp, n)) whole.push(`${d.name} ${r.id}`);
  }
  if (s.ends && !F.sameData(F.normEnds(F.sparseEnds(s.ends)), F.normEnds(s.ends))) endsBad.push(d.name);
  if (s.lifecycle && !F.sameData(F.normLifecycle(F.sparseLifecycle(s.lifecycle)), F.normLifecycle(s.lifecycle))) lcBad.push(d.name);
  const x = F.sparseSystem(s), part = o => JSON.stringify([o.rules, o.ends, o.lifecycle]).length;
  before += part(s); after += part(x);
}
console.log("rules checked:", rules > 100, "| items:", items.length > 300, "| items whose rules have no id (they keep none):", [...noId].sort().join(", "));
check("every rule reads back the same", !notBack.length, notBack);
check("no rule is kept whole", !whole.length, whole);
check("every Ends reads back the same", !endsBad.length, endsBad);
check("every Lifecycle reads back the same", !lcBad.length, lcBad);
console.log(`rules, Ends and Lifecycle bytes: about ${Math.round(before / 1000)}k -> ${Math.round(after / 1000)}k (${Math.round(100 * after / before)}%)`);

console.log("--- the shapes");
const prone = C.docs.find(d => d.name === "Prone");
console.log("Prone's first rule:", JSON.stringify(F.sparseRule(prone.system.rules[0])));
const gated = F.sparseRule({ id: "g", kind: "act", gate: { minEsc: 2, sees: true }, bb: { on: true, boons: 1 } });
console.log("a gated rule:", JSON.stringify(gated));
console.log("no top-level minEsc / sees / origin:", !("minEsc" in gated) && !("sees" in gated) && !("origin" in gated));
console.log("an origin alone keeps the gate:", JSON.stringify(F.sparseRule({ id: "o", kind: "act", gate: { origin: "r1" } }).gate));
console.log("an empty rule is its id and kind:", JSON.stringify(F.sparseRule({ id: "e", kind: "value" })));
console.log("Ends eot:", JSON.stringify(F.sparseEnds({ time: { on: true, mode: "eot" } })), "| none:", JSON.stringify(F.sparseEnds({})));
console.log("Lifecycle default:", JSON.stringify(F.sparseLifecycle({})), "| a group:", JSON.stringify(F.sparseLifecycle({ exclusiveGroup: "stance" })));
const zoneSys = { where: "map", zone: { src: "here" }, ends: F.normEnds({}), rules: [] };
console.log("a Zone's Ends stay whole:", F.sameData(F.sparseSystem(zoneSys).ends, zoneSys.ends));

console.log("--- the editor's save (fxsheet.mjs saveUpdate)");
globalThis.Hooks = { on() {}, once() {} };
const V = await import(ROOTURL + "module/fxsheet.mjs");
const upd = V.saveUpdate([F.normRule({ id: "s1", kind: "act", bb: { on: true, banes: 1 } })], { time: { on: true, mode: "eot" } });
console.log("rules saved sparse:", JSON.stringify(upd["system.rules"]));
console.log("Ends and the hover still whole:", F.sameData(upd["system.ends"], F.normEnds({ time: { on: true, mode: "eot" } })), "|", upd["system.autoHover"]);
if (bad.length) throw new Error(`t494: ${bad.join(", ")}`);
