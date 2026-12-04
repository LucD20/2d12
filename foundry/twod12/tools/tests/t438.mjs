// Run with: node tools/tests/run.mjs (or node tools/tests/t438.mjs)
// v0.0.664 (the sheets pass, item 4; foundry/mockups/creation-window/create-A.html, Lucas's answers in its brief.md; book, Chapter 5): the character
// creation window (module/createwin.mjs), from the packs (build them first): Durgan made step by step (the mockup's sample: 33 / 17, Arms +1,
// Power +2, Rally 7), what blocks Create at each step, the Quick build, the class result Create gives applyLevel (the Skill Talent in its slot),
// the HTML (five steps, no hover text, no hex, no "final" / "Rest" marker); the Health floor of a third for PCs only; the wiring.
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
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/&middot;/g, "·").replace(/&minus;/g, "−").replace(/\s+/g, " ").trim();
console.log("folks:", src.folks.map(f => `${f.name} (${f.feats.map(r => r.name).join(", ")})`).join(" | "));
console.log("classes:", src.classes.map(c => c.name).join(", "), "| Skill Talents:", src.talents.map(t => `${t.name} (${t.theme})`).join(", "));
const id = n => src.folks.find(f => f.name === n).uuid, cid = n => src.classes.find(c => c.name === n).uuid;
const miss = st => CW.crMissing(src, st).map(m => `${m[0] + 1}:${m[1]}`).join("; ") || "none";
let st = CW.crState(src);
console.log("--- new window:", miss(st));
st = CW.crAct(src, st, "folk", id("Dwarf")); st = CW.crAct(src, st, "feat", src.folks.find(f => f.name === "Dwarf").feats[0].uuid);
console.log("Dwarf, Stone Blood:", miss(st));
st = CW.crAct(src, st, "cls", cid("Paladin"));
console.log("Paladin:", miss(st));
st = CW.crAct(src, st, "attr", "pal1attr", "0", "body"); st = CW.crAct(src, st, "attr", "pal1attr", "1", "mind"); st = CW.crAct(src, st, "hh", "vigor"); st = CW.crAct(src, st, "lead", "power");
const sec = src.classes.find(c => c.name === "Paladin").sys.levels[0].sections;
console.log("Quick build lines:", sec.filter(s => s.quick?.length).map(s => `${s.title}: ${s.quick.map(u => src.rows[u]?.name).join(", ")}`).join(" | "));
st = CW.crAct(src, st, "pick", "pal1hall", sec.find(s => s.id === "pal1hall").items[0]); st = CW.crAct(src, st, "pick", "pal1react", sec.find(s => s.id === "pal1react").items[0]);
console.log("the class's choices made:", miss(st));
st = CW.crAct(src, st, "skill", "medicine", "1"); st = CW.crAct(src, st, "skill", "medicine", "1"); st = CW.crAct(src, st, "skill", "medicine", "1"); st = CW.crAct(src, st, "skill", "craft", "1"); st = CW.crAct(src, st, "skill", "athletics", "1");
console.log("skills (Medicine past the cap, a fourth point refused):", JSON.stringify(st.skills));
st = CW.crAct(src, st, "tal", src.talents.find(t => t.name === "Strong Back").uuid); st.subjects = ["Stonework and mines", "Dwarven clans"];
console.log("before the name:", miss(st)); st.name = "Durgan"; console.log("named:", miss(st));
const n = CW.crNumbers(src, st);
console.log("Durgan's numbers:", JSON.stringify(n));
const r = CW.crClassResult(src, st);
console.log("Create gives the class:", r.grant.map(g => `${src.rows[g.uuid]?.name} [${g.section}${g.kind === "talent" ? ` slot ${g.slot}` : ""}]`).join(", "), "| attrs", r.attrs.join(","), "| priority", r.priority, "| healthHigh", r.healthHigh);
for (const s of [0, 1, 2, 3, 4]) { const h = CW.crHtml(src, { ...st, step: s }), t = strip(h); console.log(`step ${s + 1} (${CW.STEPS[s]}):`, t.slice(0, 260), "…"); }
const all = [0, 1, 2, 3, 4].map(s => CW.crHtml(src, { ...st, step: s })).join("");
console.log("no hover text:", !/data-tooltip|\stitle="/.test(all), "| no hex:", !/#[0-9a-f]{3,6}\b/i.test(all.replace(/&#\d+;/g, "")), "| no marker:", !/class="mk-fin"|>final<|>Rest</.test(all), "| Create on:", /data-cr="create"(?![^>]*disabled)/.test(CW.crHtml(src, { ...st, step: 4 })));
const h1 = CW.crAct(src, CW.crState(src), "folk", id("Human"));
let h2 = CW.crAct(src, h1, "hpick", "body"); h2 = CW.crAct(src, h2, "hpick", "appeal"); h2 = CW.crAct(src, h2, "hpick", "mind");
console.log("Human: two Attributes, a third drops the first:", h2.hPicks.join(","), "|", miss(h1).split("; ").slice(0, 2).join("; "));
const q = CW.crQuick(src, CW.crState(src));
console.log("Quick build:", src.folks.find(f => f.uuid === q.folk)?.name, q.hPicks.join(","), src.rows[q.feat]?.name, "|", src.classes.find(c => c.uuid === q.cls)?.name, JSON.stringify(q.attrs), q.healthHigh, q.lead, "|", Object.values(q.picks).flat().map(u => src.rows[u]?.name).join(", "), "|", JSON.stringify(q.skills), src.rows[q.talent]?.name, "| left:", miss(q));
const qs = CW.crQuick(src, CW.crAct(src, CW.crState(src), "cls", cid("Sorcerer: Fire Bloodline")));
console.log("Quick build, the Sorcerer:", Object.values(qs.picks).flat().map(u => src.rows[u]?.name).join(", "));
// the Health floor (Lucas, 2026-12-04; Chapter 4 step 4 for PCs, Chapter 14 for NPCs: any split): data.mjs healthLine lifts the low side to a third; an NPC's numbers never go through it
const D = await import(R + "module/data.mjs"), dsrc = fs.readFileSync(new URL("module/data.mjs", R), "utf8");
console.log("PC floor (Dwarf Paladin 34 / 16):", JSON.stringify((({ vigor, resolve, moved, floor }) => ({ vigor, resolve, moved, floor }))(D.healthLine({ high: 30, low: 15, highSide: "vigor", bonus: { v: 4, r: 1 } }))));
const npcPrep = dsrc.slice(dsrc.indexOf("export class NpcData"), dsrc.indexOf("export class", dsrc.indexOf("export class NpcData") + 10));
const nb = dsrc.slice(dsrc.indexOf("export function npcBuild"), dsrc.indexOf("\n}\n", dsrc.indexOf("export function npcBuild")));
console.log("NPCs: no healthLine and no floor:", !/healthLine|super\.prepareDerivedData/.test(npcPrep) && !/\/ 3\b|floor/.test(nb));
const tw = fs.readFileSync(new URL("module/twod12.mjs", R), "utf8"), cw = fs.readFileSync(new URL("module/classwindow.mjs", R), "utf8");
console.log("wiring: the directory's button:", tw.includes('Hooks.on("renderActorDirectory"') && tw.includes("openCreateWindow"), "| game.twod12.newCharacter:", tw.includes("newCharacter:"), "| applyLevel exported:", cw.includes("export async function applyLevel"), "| mainHand and quick in the schema:", /mainHand: choice/.test(dsrc) && /quick: new ArrayField/.test(dsrc));
