// Run with: node tools/tests/run.mjs (or node tools/tests/t149.mjs)
// v0.0.185 (pack C2): the section logic of the class window (module/classlevels.mjs), on the compendium's Paladin and Archer:
// Pick 1 replaces, Pick N drops the oldest, an item leaves the other sections once taken, the Repertoire filter and its exclusions,
// "Complete" when nothing is left, Distinct Choices, confirm only when complete, each level shows only its own sections, Font of Mercy.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry ??= { utils: {} };
const L = await import(ROOTURL + "module/classlevels.mjs");
const C = await import(ROOTURL + "tools/tests/_made-up.mjs");
const PACK = { feature: "features", talent: "features", action: "actions" };
const byUuid = new Map([...C.docs, ...C.MADE_UP_PICKS].filter(d => PACK[d.type]).map(d => [C.uuidOf(PACK[d.type], d.name), d]));
const info = u => { const d = byUuid.get(u); return d ? { uuid: u, name: d.name, type: d.type, frequency: d.system.frequency ?? "", escalation: d.system.escalation ?? 0, category: d.system.category ?? "", group: d.type === "talent" ? d.system.group ?? "" : "" } : null; };
const U = n => [...byUuid].find(([, d]) => d.name === n && PACK[d.type])?.[0];
const N = u => info(u)?.name ?? u;
// v0.0.936: the levels above 1 are switched off: levels 2 to 4 are the fixture's (class-levels-fixture.json)
const OLD = JSON.parse((await import("node:fs")).readFileSync(new URL("./class-levels-fixture.json", import.meta.url), "utf8"));
const withLevels = (n, k) => { const s = C.docs.find(d => d.type === "class" && d.name === n).system; return { ...s, levels: [s.levels[0], ...OLD[k].levels], repertoire: OLD[k].repertoire }; };
const pal = withLevels("Paladin", "paladin"), arc = withLevels("Archer", "archer");
const talents = C.docs.filter(d => d.type === "talent" || (d.type === "action" && /^talent/i.test(d.system.category ?? ""))).map(d => C.uuidOf(PACK[d.type], d.name));
const show = (m, label) => console.log(`${label}: ${m.made} of ${m.total} made, complete ${m.complete} |`, m.sections.map(x => `${x.s.title} [${x.pill}]${x.kind === "choice" ? ` ${x.list.map(N).join("/") || "-"}` : ""}`).join(" | "));

console.log("--- choices to make (a new character)");
console.log("Paladin:", [1, 2, 3].map(l => `level ${l} ${L.choicesToMake(pal, l, info)}`).join(", "), "| Archer:", [1, 2, 3].map(l => `level ${l} ${L.choicesToMake(arc, l, info)}`).join(", "));
console.log("Attribute increases (Details tab):", L.attrLine(pal), "|", L.attrLine(arc));

console.log("--- the Paladin's level 1");
let picks = {}, attrs = {};
const m0 = L.levelModel(pal, 1, { info, talents });
show(m0, "nothing chosen");
// batch 5 (v0.0.507, Lucas 2026-11-25): no Art and no Escalation ability at level 1 any more
console.log("no Art or Escalation section at level 1:", !m0.sections.some(x => ["pal1art", "pal1esc2"].includes(x.s.id)));
const hall = pal.levels[0].sections.find(s => s.id === "pal1hall");
picks = L.togglePick(picks, hall, U("Binding Light"));
picks = L.togglePick(picks, hall, U("Lay On Hands"));
console.log("Pick 1: choosing Lay On Hands after Binding Light replaces it:", picks.pal1hall.map(N).join(", "));
picks = L.togglePick(picks, hall, U("Lay On Hands"));
console.log("choosing it again puts it back:", JSON.stringify(picks.pal1hall));
const p3 = { ...hall, id: "x", pick: 2 };
let pp = {};
for (const n of ["Binding Light", "Lay On Hands", "Word of Radiance"]) pp = L.togglePick(pp, p3, U(n));
console.log("Pick 2: a third choice drops the oldest:", pp.x.map(N).join(", "));
attrs = L.setAttr(attrs, pal.levels[0].sections, "pal1attr", 0, "appeal");
console.log("Distinct Choices: Appeal for pair 1:", JSON.stringify(attrs.pal1attr));
attrs = L.setAttr(attrs, pal.levels[0].sections, "pal1attr", 0, "body");
attrs = L.setAttr(attrs, pal.levels[0].sections, "pal1attr", 1, "mind");
console.log("Body, then Mind:", JSON.stringify(attrs.pal1attr), "| list:", L.attrList(pal, 1, attrs).join(", "));
const dist = [{ id: "d", kind: "attr", pairs: [{ a: "body", b: "appeal" }, { a: "appeal", b: "instinct" }] }];
let da = L.setAttr({}, dist, "d", 0, "appeal");
da = L.setAttr(da, dist, "d", 1, "appeal");
console.log("the book's example (Body or Appeal, Appeal or Instinct): Appeal moves to the second pair and the first must be chosen again:", JSON.stringify(da.d));
console.log("an Attribute chosen at an earlier level can't be chosen:", JSON.stringify(L.setAttr({}, dist, "d", 0, "appeal", ["appeal"])));
for (const [id, n] of [["pal1hall", "Binding Light"], ["pal1react", "Shield of Faith"]]) picks = L.togglePick(picks, pal.levels[0].sections.find(s => s.id === id), U(n));
show(L.levelModel(pal, 1, { info, talents, picks, attrs }), "all but the Talent");
picks = L.togglePick(picks, pal.levels[0].sections.find(s => s.id === "pal1skill"), U("Test Card 55"));
const m1 = L.levelModel(pal, 1, { info, talents, picks, attrs });
console.log("with the Skill Talent: complete", m1.complete, `(${m1.made} of ${m1.total})`);
console.log("what confirm gives:", L.levelPlan(pal, 1, m1).map(g => `${N(g.uuid)} (${g.title})`).join(", "));

console.log("--- the same item in two sections");
const two = { levels: [{ sections: [
  { id: "a", title: "First", kind: "items", mode: "choice", pick: 1, items: [U("Test Card 50"), U("Test Card 121")] },
  { id: "b", title: "Second", kind: "items", mode: "choice", pick: 1, items: [U("Test Card 50"), U("Test Card 121")] }] }] };
let tp = L.togglePick({}, two.levels[0].sections[0], U("Test Card 50"));
show(L.levelModel(two, 1, { info, picks: tp }), "Test Card 50 chosen in First");
console.log("also in (Levels window):", L.alsoIn(two, 1, two.levels[0].sections[0], U("Test Card 121")).join(", "));
tp = L.togglePick(tp, two.levels[0].sections[1], U("Test Card 121"));
show(L.levelModel(two, 1, { info, picks: tp }), "Test Card 121 chosen in Second");
show(L.levelModel(two, 1, { info, owned: [U("Test Card 50"), U("Test Card 121")] }), "both owned from before");

console.log("--- level up: only that level's sections; what the character owns leaves the choices");
const owned = [U("Judge"), U("Smite"), U("Binding Light"), U("Hold the Line"), U("Test Card 03"), U("Word of Radiance"), U("Test Card 55")];
show(L.levelModel(pal, 2, { info, talents, owned }), "Paladin level 2");
const t2 = L.levelModel(pal, 2, { info, talents, owned }).sections.find(x => x.s.kind === "talent");
console.log("the level 2 Talent doesn't offer Test Card 55 (owned):", !t2.list.includes(U("Test Card 55")), `| ${t2.list.length} Talents offered`);
show(L.levelModel(pal, 3, { info, owned }), "Paladin level 3");
show(L.levelModel(arc, 2, { info, talents, owned: [U("Test Card 108"), U("Test Card 75"), U("Test Card 39"), U("Test Card 02"), U("Test Card 64"), U("Test Card 88")] }), "Archer level 2");
console.log("Repertoire filter: Any", L.candidates({ kind: "repertoire", freq: "any" }, pal, info).map(N).join(", "), "| Turn", L.candidates({ kind: "repertoire", freq: "turn" }, pal, info).map(N).join(", "), "| Passive", L.candidates({ kind: "repertoire", freq: "passive" }, pal, info).length);
const withPassive = { ...pal, repertoire: [...pal.repertoire, U("Test Card 121")] };
console.log("a Feature in the Repertoire is Passive:", L.candidates({ kind: "repertoire", freq: "passive" }, withPassive, info).map(N).join(", "), "| and in Any:", L.candidates({ kind: "repertoire", freq: "any" }, withPassive, info).includes(U("Test Card 121")));
const grantedRep = { levels: [{ sections: [{ id: "g", title: "Core", kind: "items", mode: "granted", items: [U("Word of Radiance")] }, { id: "r", title: "Encounter Pick", kind: "repertoire", pick: 1, freq: "encounter" }] }], repertoire: pal.repertoire };
show(L.levelModel(grantedRep, 1, { info }), "a Repertoire pick excludes what this level grants");
show(L.levelModel(grantedRep, 1, { info, owned: [U("Bulwark of Faith")] }), "and what the character owns");

console.log("--- the Levels window's lines");
for (const s of pal.levels[0].sections) console.log(`${s.title}:`, JSON.stringify(L.playerSees(pal, 1, s, info)));
console.log("an empty section:", JSON.stringify(L.playerSees(pal, 1, { kind: "items", mode: "choice", pick: 1, items: [] }, info)), "| too few:", JSON.stringify(L.playerSees(pal, 1, { kind: "items", mode: "choice", pick: 3, items: [U("Binding Light")] }, info)));
console.log("the Stage line:", [1, 4, 5, 8].map(l => `${l}: ${L.stageLine(l) || "-"}`).join(" | "));
