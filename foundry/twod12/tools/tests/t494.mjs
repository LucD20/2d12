// Run with: node tools/tests/run.mjs (or node tools/tests/t494.mjs)
// v0.0.750 (stage 5): the shapes are sparse by nature (normRule adds nothing); a stored rule is its own sparse form, Ends and ifAppliedAgain too.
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
const noId = new Set(), notBack = [], notSparse = [], endsBad = [], lcBad = [];
for (const d of items) {
  const s = d.system ?? {};
  for (const r of s.rules ?? []) {
    rules++;
    const sp = F.sparseRule(r), n = F.normRule(r);
    if (!F.sameData({ ...F.normRule(sp), id: n.id }, n)) notBack.push(`${d.name} ${r.id}`);
    if (!r.id) noId.add(d.name);
    if (!F.sameData(sp, r)) notSparse.push(`${d.name} ${r.id}`);
  }
  if (s.ends && !F.sameData(F.normEnds(F.sparseEnds(s.ends)), F.normEnds(s.ends))) endsBad.push(d.name);
  if (s.ifAppliedAgain && !F.sameData(F.normIfAppliedAgain(F.sparseIfAppliedAgain(s.ifAppliedAgain)), F.normIfAppliedAgain(s.ifAppliedAgain))) lcBad.push(d.name);
  const x = F.sparseSystem(s), part = o => JSON.stringify([o.rules, o.ends, o.ifAppliedAgain]).length;
  before += part(s); after += part(x);
}
console.log("rules checked:", rules > 100, "| items:", items.length > 300, "| items whose rules have no id (v0.1.FX, H9: every type gets them):", [...noId].sort().join(", ") || "none");
check("every rule reads back the same", !notBack.length, notBack);
check("every stored rule is already sparse", !notSparse.length, notSparse);
check("every Ends reads back the same", !endsBad.length, endsBad);
check("every ifAppliedAgain reads back the same", !lcBad.length, lcBad);
console.log(`rules, Ends and ifAppliedAgain bytes: about ${Math.round(before / 1000)}k -> ${Math.round(after / 1000)}k (${Math.round(100 * after / before)}%)`);

console.log("--- the shapes");
const prone = C.docs.find(d => d.name === "Prone");
console.log("Prone's first rule:", JSON.stringify(F.sparseRule(prone.system.rules[0])));
const gated = F.sparseRule({ id: "g", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ atLeast: ["self:escalation", 2] }, "self:sees:origin"] });
console.log("a gated rule:", JSON.stringify(gated));
console.log("no gate:", !("gate" in gated) && !("minEsc" in gated) && !("sees" in gated));
console.log("an empty rule is its id and kind:", JSON.stringify(F.sparseRule({ id: "e", ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus" })));
console.log("Ends eot:", JSON.stringify(F.sparseEnds({ duration: { until: "endOfTurn" } })), "| none:", JSON.stringify(F.sparseEnds({})));
console.log("ifAppliedAgain default:", JSON.stringify(F.sparseIfAppliedAgain({})), "| a group:", JSON.stringify(F.sparseIfAppliedAgain({ exclusiveGroup: "stance" })), "| its max 1 dropped:", JSON.stringify(F.sparseIfAppliedAgain({ exclusiveGroup: "stance", exclusiveGroupMax: 1 })));
const zoneSys = { where: "onMap", zone: { area: "setHere", shape: "emanation", size: 2, inside: [{ row: "givesEffect", affects: "enemies", effect: {} }] }, ends: F.normEnds({}), rules: [] };
console.log("a Zone's Ends stay whole:", F.sameData(F.sparseSystem(zoneSys).ends, zoneSys.ends));

console.log("--- the editor's save (fxsheet.mjs saveUpdate)");
globalThis.Hooks = { on() {}, once() {} };
const V = await import(ROOTURL + "module/fxsheet.mjs");
const upd = V.saveUpdate([F.normRule({ id: "s1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } })], { duration: { until: "endOfTurn" } });
console.log("rules saved sparse:", JSON.stringify(upd["system.rules"]));
console.log("Ends saved whole (ForcedReplacement where Foundry has it):", F.sameData(upd["system.ends"], F.normEnds({ duration: { until: "endOfTurn" } })), "|", upd["system.autoHover"]);
if (bad.length) throw new Error(`t494: ${bad.join(", ")}`);
