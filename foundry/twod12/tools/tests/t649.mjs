// Run with: node tools/tests/run.mjs (or node tools/tests/t649.mjs)
// v0.0.964 (Lucas, 2026-12-23: "Yes, build the Cone for cards now"; book, Chapter 3, Cone): a Cone as an Action's or a Zone's area: its words wherever an
// area is written or read, the sheets' choices, its side view by rows. Its aiming on the map: checklist/n964-cone-squares.mjs.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = {}; globalThis.game = { settings: { get: () => true } };
globalThis.foundry = { applications: { api: { ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const L = await import(ROOTURL + "module/linearea.mjs"), CFG = await import(ROOTURL + "module/config.mjs"), SF = await import(ROOTURL + "module/sitframe.mjs"), R = await import(ROOTURL + "module/fxrules.mjs");
const AP = await import(ROOTURL + "module/areaplace.mjs"), GEN = await import(ROOTURL + "module/gen.mjs"), GC = await import(ROOTURL + "module/gencard.mjs"), AS = await import(ROOTURL + "module/aftersteps.mjs"), CG = await import(ROOTURL + "tools/cardgen.mjs");
const j = x => JSON.stringify(x);
console.log("--- written the book's way");
console.log(["burst", "emanation", "line", "cone", undefined].map(s => L.areaWords(s, 5)).join(" | "), "|", L.areaWords("cone", "3 / 5"));
console.log("the bar's title, with a Distance only where the area has one:", ["burst", "line", "cone"].map(s => SF.areaTag(s, 5, 10)).join(" | "));
console.log("a Zone of its own:", R.zoneAreaText({ area: "setHere", shape: "cone", size: 4 }), "| kept as it is written:", R.normZone({ area: "setHere", shape: "cone", size: 4 }).shape);
console.log("--- read");
console.log("an Area line:", j(CFG.parseArea("Cone 5")), j(CFG.parseArea("Line 10")), j(CFG.parseArea("5 Cone")));
console.log("a pasted card:", j(GC.areaOf("Cone 5")), "| the compendium's cards:", j(CG.areaOf({ area: "Cone 5", target: "All creatures in the Area" })), j(CG.areaOf({ area: "Cone 3 / 5" })?.sizes));
console.log("a text's words:", GEN.convertEffects("A Cone 5 of fire. Lasts 1 round. The Cone is hot."));
console.log("--- placed: from you, with no Distance and no \"and the creature it is around\", whatever was set before it became a Cone");
const d = { area: "Cone 5", areaCfg: { size: 5, shape: "cone", within: 8, withinRange: "far", center: true, keep: true, rounds: 2, targets: "enemies" } };
console.log(j(CFG.areaConfigOf(d))); console.log(CFG.areaButton(d));
console.log("the order of events:", AS.versionEvents({ areaCfg: d.areaCfg, traits: [] }, { ap: 2 }).find(e => e.tile === "A")?.sub);
console.log("--- the sheets offer it");
const src = f => fs.readFileSync(ROOT + "module/" + f, "utf8");
console.log(["actionsheet.mjs", "fxsheet.mjs", "builder.mjs"].map(f => `${f} ${/\["cone", "Cone/.test(src(f))}`).join(", "));
const AH = await import(ROOTURL + "module/actionsheet.mjs"), html = AH.actionTabHtml({ sys: { areaCfg: d.areaCfg, versions: [{ ap: 2, areaSize: 0, t1: [], t2: [], t3: [], fx: { all: [], t1: [], t2: [], t3: [] }, after: "" }], traits: [], rules: [] }, v: 0, step: 0, show: {}, open: new Set(), stageOpen: -1, names: {}, lines: {}, card: "", rulesTab: "", ruleLabels: [], dmgText: () => "", calc: [], onActor: false, basicRatings: [], basicSuggest: "" });
console.log("the Action sheet's Area:", /An Area<\/[^>]+><span class="fr-psum">([^<]*)|fr-psum">(Cone[^<]*)/.exec(html)?.slice(1).find(Boolean), "| no Placed row:", !html.includes("@placed"), "| no \"creature it is around\":", !html.includes("areaCfg.center"));
const pv = R.previewCells("cone", 5), row = {}; for (const c of pv.cells) { const x = c.split(",")[0] - 5; row[x] = (row[x] ?? 0) + 1; }
console.log("a Zone's preview, straight:", Object.values(row).join(", "));
console.log("--- from the side: each row's lowest and highest square (\"part\": only some of the row's squares reach it)");
const side = (dir, over = 0, tall = 1, n = 5) => { const st = { ...AP.areaState({ shape: "cone", n, base: [{ i: 0, j: 0 }], dir, tall }), over }, m = new Map();
  for (const c of AP.coneSide(st)) (m.get(c.x) ?? m.set(c.x, []).get(c.x)).push(c); 
  return [...m].sort((a, b) => a[0] - b[0]).map(([x, l]) => { const f = l.filter(c => !c.part).map(c => c.z), z = l.map(c => c.z); return `${x}: ${f.length ? `${Math.min(...f)} to ${Math.max(...f)}` : "none"}${f.length < z.length ? ` (part ${Math.min(...z)} to ${Math.max(...z)})` : ""}`; }).join(" | "); };
console.log("straight:", side({ x: 1, y: 0 })); console.log("on a corner:", side({ x: 1, y: 1 }));
console.log("over heads:", side({ x: 1, y: 0 }, 1)); console.log("a Large creature's:", side({ x: 1, y: 0 }, 0, 2));
const st = AP.areaState({ shape: "cone", n: 5, base: [{ i: 10, j: 10 }], dir: { x: 1, y: 0 }, tall: 1 });
const orc = { name: "Orc", x: 13, y: 11, z: 1, size: 1, status: "hit" }, near = { name: "Imp", x: 11, y: 10, z: 1, size: 1, status: "above" };
console.log("the creatures stand on their rows:", AP.sideBoxes([orc, near], st).map(b => `${b.names} ${b.x}`).join(", "));
const h = AP.sideViewHtml({ st, ground: 0, list: [orc, near] });
console.log("its title and user:", /<span>([^<]*)<\/span><\/div>/.exec(h)?.[1], "|", /class="sv-src"/.test(h), "| both tones:", /class="sv-area"/.test(h) && /class="part sv-area"/.test(h));
