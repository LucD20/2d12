// Run with: node tools/tests/run.mjs (or node tools/tests/t552.mjs)
// v0.0.800 (book, Chapter 5, Defense Points; Chapter 2, Defenses; Chapter 4, Health Pool): a PC's Armor Defense is 11 + its Defense points in it and its
// Ward Defense 12 + its points in it + Ward value (no Power Modifier); a point can give Vigor or Resolve instead (4 at Stage 0, 5 / 6 / 8 placeholders),
// before the floor of a third. The class's points at level 1, +1 at level 4, +2 at level 12; a point not placed counts in Armor Defense.
// The creation window's choice (crAct "dp"), its numbers and its class result; the class window's count (dpGain) and its wiring (from the packs: build them first).
const R = new URL("../../", import.meta.url).href;
const enrichHTML = async t => String(t ?? "").replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, b, l) => l ?? b);
const F = class { constructor(...a) { this.a = a; } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F, ObjectField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML } } } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: {} };
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined } }; globalThis.fromUuid = async () => null;
const fs = await import("node:fs");
const CW = await import(R + "module/createwin.mjs");
const AC = await import(R + "module/actioncard.mjs");
const dir = new URL("packs/_source/", R).pathname, byUuid = {};
for (const p of ["actions", "features", "classes"]) for (const f of fs.readdirSync(dir + p)) { const j = JSON.parse(fs.readFileSync(dir + p + "/" + f)); byUuid[`Compendium.twod12.${p}.Item.${j._id}`] = j; }
const asItem = (u, d) => ({ id: d._id, uuid: u, name: d.name, type: d.type, img: d.img, getFlag: () => undefined, system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: d.system.versions ?? [] } });
const rows = {}, cards = {};
const add = async u => { const d = byUuid[u]; if (!d) return null; if (!rows[u]) { const it = asItem(u, d); rows[u] = CW.rowOf(it); cards[u] = await AC.buildSoloCard(it); } return rows[u]; };
const ent = Object.entries(byUuid), order = n => ({ Human: 0, Dwarf: 1, Elf: 2, Paladin: 0, Archer: 1 })[n] ?? 9;
const folks = [], classes = [], talents = [];
for (const [u, d] of ent.filter(([, d]) => d.type === "folk").sort((a, b) => order(a[1].name) - order(b[1].name))) folks.push({ uuid: u, name: d.name, sys: d.system, feats: (await Promise.all(d.system.features.map(add))).filter(Boolean) });
for (const [u, d] of ent.filter(([, d]) => d.type === "class" && d.system.levels?.length).sort((a, b) => order(a[1].name) - order(b[1].name))) { for (const s of d.system.levels[0].sections) for (const x of s.items ?? []) await add(x); classes.push({ uuid: u, name: d.name, sys: d.system }); }
for (const [u, d] of ent.filter(([, d]) => d.type === "talent" && d.system.group === "skill")) talents.push(await add(u));
talents.sort((a, b) => a.name.localeCompare(b.name));
const src = { folks, classes, talents, rows, cards };
const D = await import(R + "module/data.mjs");
const { TWOD12 } = await import(R + "module/config.mjs");
const CWin = await import(R + "module/classwindow.mjs");
console.log("--- the constants: AD from", TWOD12.defenseBase, "| WD from", TWOD12.wardBase, "| gains", JSON.stringify(TWOD12.defensePointGains), "| Health a point by Stage", TWOD12.healthPerDefensePoint.join(" / "));
const pts = (o, l) => { const r = D.defensePointsOf({ classPoints: o.c, level: l, places: o.p }); return `AD ${r.ad} WD ${r.wd} Vigor ${r.vigor} Resolve ${r.resolve} (total ${r.total})`; };
for (const [label, o, l] of [
  ["Paladin, level 1, nothing placed", { c: 3, p: {} }, 1],
  ["Paladin, level 1, ad / wd / vigor", { c: 3, p: { 1: ["ad", "wd", "vigor"] } }, 1],
  ["Paladin, level 3, a level 4 point already written", { c: 3, p: { 1: ["ad", "ad", "ad"], 4: ["wd"] } }, 3],
  ["Paladin, level 4, its new point in Resolve", { c: 3, p: { 1: ["ad", "ad", "ad"], 4: ["resolve"] } }, 4],
  ["Archer, level 12, two more in WD", { c: 1, p: { 1: ["wd"], 4: ["ad"], 12: ["wd", "wd"] } }, 12],
  ["Archer, level 1, an unknown place (counts in AD)", { c: 1, p: { 1: ["shield"] } }, 1],
  ["no class points", { c: 0, p: {} }, 1]]) console.log(label.padEnd(52), pts(o, l));
console.log("--- the Health line with points in Health (before the floor of a third)");
for (const [label, o] of [
  ["Human Paladin 30 / 15, +3 / +2, no points", { high: 30, low: 15, bonus: { v: 3, r: 2 } }],
  ["the same, one point in Vigor (4)", { high: 30, low: 15, bonus: { v: 3, r: 2 }, extra: { v: 4, r: 0 } }],
  ["the same, three in Resolve (12)", { high: 30, low: 15, bonus: { v: 3, r: 2 }, extra: { v: 0, r: 12 } }],
  ["Elf Archer 24 / 12 high on Resolve, +1 / +4, one in Resolve", { high: 24, low: 12, highSide: "resolve", bonus: { v: 1, r: 4 }, extra: { v: 0, r: 4 } }]]) {
  const h = D.healthLine(o); console.log(label.padEnd(60), `Vigor ${h.vigor} Resolve ${h.resolve} pool ${h.pool} moved ${h.moved} | from points ${h.pointVigor} / ${h.pointResolve}`);
}
console.log("--- the class window's count: dpGain");
const pal = src.classes.find(c => c.name === "Paladin").sys;
console.log([1, 2, 4, 8, 12].map(l => `level ${l}: ${CWin.dpGain(pal, l)}`).join(" | "), "| the classes:", src.classes.map(c => `${c.name} ${c.sys.defensePoints}`).join(", "));
console.log("--- the creation window (Durgan, Dwarf Paladin)");
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/&minus;/g, "−").replace(/\s+/g, " ").trim();
const id = n => src.folks.find(f => f.name === n).uuid, cid = n => src.classes.find(c => c.name === n).uuid;
let st = CW.crState(src);
st = CW.crAct(src, st, "folk", id("Dwarf")); st = CW.crAct(src, st, "cls", cid("Paladin")); st = CW.crAct(src, st, "hh", "vigor");
const show = s => { const n = CW.crNumbers(src, s); return `AD ${n.armor} WD ${n.ward} | Vigor ${n.vigor} Resolve ${n.resolve} pool ${n.pool} | dp ${JSON.stringify(s.dp)}`; };
console.log("nothing placed:", show(st));
st = CW.crAct(src, st, "dp", "1", "wd"); console.log("point 2 in WD:", show(st));
st = CW.crAct(src, st, "dp", "2", "vigor"); console.log("point 3 in Vigor:", show(st));
st = CW.crAct(src, st, "dp", "5", "wd"); console.log("a 6th point (ignored):", show(st));
st = CW.crAct(src, st, "dp", "0", "armor"); console.log("an unknown place (ignored):", show(st));
console.log("the class result's defense:", JSON.stringify(CW.crClassResult(src, st).defense));
const html = CW.crHtml(src, { ...st, step: 1 });
console.log("class step shows the rows:", (html.match(/data-cr="dp"/g) ?? []).length, "buttons |", /Defense points/.test(html), "| summary:", strip(CW.crHtml(src, { ...st, step: 4 })).match(/Defenses.{0,60}/)?.[0]);
st = CW.crAct(src, st, "cls", cid("Archer")); console.log("another class clears them:", show(st));
console.log("--- the wiring");
const srcOf = f => fs.readFileSync(new URL(f, R), "utf8");
const cw = srcOf("module/classwindow.mjs"), dt = srcOf("module/data.mjs");
console.log("class window: rows", /segBtn\("dp"/.test(cw), "| locked from Stage 1 in a swap", /data-dp="\/g, ' disabled data-dp="/.test(cw), "| resolve carries it", /defense: \[\.\.\.this\.dpl\]/.test(cw), "| applyLevel writes defensePlaces", /"system\.defensePlaces"/.test(cw));
console.log("data: no baseAd left", !/cs\.baseAd/.test(dt), "| no Power Modifier in WD", !/B \+ pm \+/.test(dt), "| Health gets the points", /extra: \{ v: this\.defensePts\.vigor/.test(dt));
