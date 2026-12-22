// Run with: node tools/tests/run.mjs (or node tools/tests/t605.mjs)
// A class level's section of groups to open (classlevels.mjs "groups"; the Kineticist's Gates, from the packs: build them first): the modes and
// how many groups each opens, what an open group gives, how many items are chosen in each mode, what is still missing in words, the Quick build,
// what the level gives (levelPlan: each card with its group), the creation window's Level 1 with it, and Ragde's pregen read back.
const R = new URL("../../", import.meta.url).href;
const enrichHTML = async t => String(t ?? "");
const F = class { constructor(...a) { this.a = a; } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F, ObjectField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML } } } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: {} };
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined } }; globalThis.fromUuid = async () => null;
const fs = await import("node:fs");
const CL = await import(R + "module/classlevels.mjs"), CW = await import(R + "module/createwin.mjs");
const dir = new URL("packs/_source/", R).pathname, byUuid = {};
for (const p of ["actions", "features", "classes"]) for (const f of fs.readdirSync(dir + p)) { const j = JSON.parse(fs.readFileSync(dir + p + "/" + f)); if (j.system) byUuid[`Compendium.twod12.${p}.Item.${j._id}`] = j; }
const nm = u => byUuid[u]?.name ?? u, id = n => Object.keys(byUuid).find(u => byUuid[u].name === n);
const kin = Object.values(byUuid).find(d => d.type === "class" && d.name === "Kineticist"), sec = kin.system.levels[0].sections.find(CL.isGroups);
console.log("the section:", sec.id, sec.title, "|", sec.modes.map(m => `${m.name} ${m.groups}`).join(", "), "|", sec.groups.map(g => `${g.name}: gives ${g.grants.map(nm).join(", ")}; offers ${g.items.map(nm).join(", ")}`).join(" | "), "| pick", sec.pick, sec.pickTitle);
console.log("the old three sections are gone:", !kin.system.levels[0].sections.some(s => /kin1earth|kin1fire|kin1spells/.test(s.id)));
const say = (label, p) => { const g = CL.groupState(sec, p); console.log(`${label}: mode ${g.mode?.name ?? "none"} | open ${g.open.map(x => x.name).join(", ") || "none"} ${g.open.length} / ${g.needGroups} | gives ${g.grants.map(x => `${nm(x.uuid)} (${x.group})`).join(", ") || "nothing"} | ${g.word} ${g.chosen.length} / ${g.need} | missing: ${g.missing.join("; ") || "nothing"}${g.ask ? ` | ${g.ask}` : ""}${g.short ? ` ${g.short}` : ""}`); return p; };
let p = say("nothing chosen", {});
p = say("Dual Gate", CL.groupPick(p, sec, "mode", "dual"));
p = say("Earth", CL.groupPick(p, sec, "group", "earth"));
p = say("Fire", CL.groupPick(p, sec, "group", "fire"));
p = say("Fault Line", CL.groupPick(p, sec, "item", id("Fault Line")));
p = say("Stonebind Grit, Heat Shimmer", CL.groupPick(CL.groupPick(p, sec, "item", id("Stonebind Grit")), sec, "item", id("Heat Shimmer")));
const dual = p;
p = say("Fault Line dropped (its mark)", CL.groupPick(p, sec, "item", id("Fault Line")));
p = say("its row clicked twice (only: never drops)", CL.groupPick(CL.groupPick(p, sec, "item", id("Fault Line"), { only: true }), sec, "item", id("Fault Line"), { only: true }));
p = say("Single Gate (Fire closes, its spell goes)", CL.groupPick(dual, sec, "mode", "single"));
p = say("Fire in its place", CL.groupPick(p, sec, "group", "fire"));
p = say("Heat Shimmer", CL.groupPick(p, sec, "item", id("Heat Shimmer")));
p = say("Earth again", CL.groupPick(p, sec, "group", "earth"));
p = say("Quick build from nothing", CL.groupQuick({}, sec));
p = say("Quick build keeps Single Gate, Fire", CL.groupQuick(CL.groupPick(CL.groupPick({}, sec, "mode", "single"), sec, "group", "fire"), sec));
// what the level gives
const info = u => (byUuid[u] ? { uuid: u, name: byUuid[u].name, type: byUuid[u].type } : null);
const plan = pk => CL.levelPlan(kin.system, 1, CL.levelModel(kin.system, 1, { picks: pk, info })).filter(g => g.section === sec.id).map(g => `${nm(g.uuid)}${g.group ? ` (${g.group})` : ""}`).join(", ");
console.log("Dual Gate gives:", plan(dual));
console.log("Single Gate, Earth gives:", plan(CL.groupQuick(CL.groupPick({}, sec, "mode", "single"), sec)));
const x = CL.levelModel(kin.system, 1, { picks: {}, info }).sections.find(s => s.kind === "groups");
console.log("the level's model:", x.kind, x.pill, "done", x.done, "|", CL.levelModel(kin.system, 1, { picks: dual, info }).sections.find(s => s.kind === "groups").pill);
console.log("every card it names:", CL.sectionUuids(sec).map(nm).join(", "));
// the creation window
const rows = {}, cards = {};
for (const [u, d] of Object.entries(byUuid)) if (d.type !== "class" && d.type !== "folk") { rows[u] = CW.rowOf({ uuid: u, name: d.name, type: d.type, img: d.img, system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: d.system.versions ?? [] } }); cards[u] = `<div class="card">${d.name}</div>`; }
const ent = Object.entries(byUuid), src = { rows, cards, talents: ent.filter(([, d]) => d.type === "talent" && d.system.group === "skill").map(([u]) => rows[u]),
  folks: ent.filter(([, d]) => d.type === "folk").map(([u, d]) => ({ uuid: u, name: d.name, sys: d.system, feats: d.system.features.map(f => rows[f]).filter(Boolean) })),
  classes: ent.filter(([, d]) => d.type === "class" && d.system.levels?.length).map(([u, d]) => ({ uuid: u, name: d.name, sys: d.system })) };
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/&middot;/g, "·").replace(/\s+/g, " ").trim();
let st = CW.crState(src);
st = CW.crAct(src, st, "folk", src.folks.find(f => f.name === "Human").uuid); st = CW.crAct(src, st, "cls", src.classes.find(c => c.name === "Kineticist").uuid); st = CW.crAct(src, st, "step", "2");
const lv = s => CW.crMissing(src, s).filter(m => m[0] === 2).map(m => m[1]).join("; ") || "nothing";
console.log("--- creation, Level 1 | missing:", lv(st));
const pane = s => strip(CW.crHtml(src, s).split('<div class="stage')[1].split("<footer")[0].replace(/<div class="ol-card">[\s\S]*$/, "")).replace(/^[^>]*> /, "");
console.log(pane(st));
st = CW.crAct(src, st, "gmode", sec.id, "single"); st = CW.crAct(src, st, "ggroup", sec.id, "earth");
console.log("Single Gate, Earth | missing:", lv(st)); console.log(pane(st));
st = CW.crAct(src, st, "rowpick", sec.id, id("Fault Line")); st = CW.crAct(src, st, "rowpick", sec.id, id("Fault Line")); st = CW.crAct(src, st, "pick", sec.id, id("Stonebind Grit"));
console.log("a row clicked twice, a mark once | missing:", lv(st), "| the step line:", strip(CW.crHtml(src, st).split("</nav>")[0]).match(/3 Level 1 [^4]*/)[0].trim());
const q = CW.crQuick(src, CW.crState(src)); const kq = CW.crQuick(src, CW.crAct(src, CW.crAct(src, CW.crState(src), "folk", src.folks.find(f => f.name === "Human").uuid), "cls", src.classes.find(c => c.name === "Kineticist").uuid));
console.log("Quick build on the Kineticist:", JSON.stringify(Object.fromEntries(Object.entries(kq.picks).map(([k, v]) => [k, v.map(nm)]))), "| missing at Level 1:", lv(kq), "| the first class's Quick build still completes:", !CW.crMissing(src, { ...q, name: "x" }).some(m => m[0] === 2));
const res = CW.crClassResult(src, kq);
console.log("Create gives:", res.grant.map(g => `${nm(g.uuid)}${g.group ? ` (${g.group})` : ""}`).join(", "));
const html = CW.crHtml(src, st);
console.log("the rows: no cost box, no Passive:", !/class="cost"|abar|>Passive</.test(html), "| the diamond before the picture:", html.indexOf('class="ol-mk"') > 0 && /class="ol-mk"[^>]*>.*?<\/button><button[^>]*class="ol-r"[^>]*><img class="ol-pic"/.test(html), "| labels of 3 words at most:", [...html.matchAll(/<button[^>]*data-cr="(?:gmode|ggroup)"[^>]*>([^<]*)</g)].every(m => m[1].split(" ").length <= 3));
// Ragde's pregen: the same cards, the choice recorded
const ragde = JSON.parse(fs.readFileSync(dir + "pcs/ragde-level-1.pc.json")), rc = ragde.items.find(i => i.type === "class");
console.log("Ragde's record:", JSON.stringify(Object.fromEntries(Object.entries(rc.flags.twod12.classPicks[1]).map(([k, v]) => [k, v.map(nm)]))));
console.log("Ragde's cards:", ragde.items.filter(i => i.flags?.twod12?.classSection === sec.id).map(i => `${i.name} (${i.flags.twod12.classGroup})`).join(", "));
const g = CL.groupState(sec, rc.flags.twod12.classPicks[1]);
console.log("read back:", g.mode.name, "|", g.open.map(o => o.name).join(", "), "|", g.chosen.map(nm).join(", "), "| missing:", g.missing.join("; ") || "nothing", "| the pregen holds what the plan gives:", plan(rc.flags.twod12.classPicks[1]).replace(/ \(\w+\)/g, "").split(", ").every(n => ragde.items.some(i => i.name === n)));
console.log("his Skill Talent in its slot:", ragde.items.filter(i => i.type === "talent").map(i => `${i.name} (${i.flags.twod12.slot})`).join(", "));
// the rule Single Gate's other benefits would need is not in the data: nothing was added to the rules engine
console.log("Single Gate gives no card of its own:", (sec.modes.find(m => m.id === "single").grants ?? []).length === 0);
