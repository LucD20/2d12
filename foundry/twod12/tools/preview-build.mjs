// The Build tab, the Choices window and the creation window's Level 1, drawn by the system's own renderers (module/outline.mjs, createwin.mjs,
// choiceswin.mjs, classwindow.mjs's data) from the built packs (packs/_source), for a look without Foundry:
//   node tools/preview-build.mjs          writes foundry/mockups/build-choices/built/*.html and, with Playwright, their screenshots (dark, light)
// What it cannot show: the sheet's own frame and tabs, a click's handler, a drag. The Stage band is the template's markup, written by hand here.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url)), SYS = path.resolve(here, ".."), OUT = path.resolve(SYS, "../mockups/build-choices/built");
const R = new URL("../", import.meta.url).href;
const enrichHTML = async t => String(t ?? "").replace(/@(\w+)\[([^\]]*)\](?:\{([^}]*)\})?/g, (m, k, b, l) => l ?? b);
const F = class { constructor(...a) { this.a = a; } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F, ObjectField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML } } } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: {} };
const dir = path.join(SYS, "packs/_source"), byUuid = {};
const asItem = (u, d) => ({ id: d._id, uuid: u, name: d.name, type: d.type, img: d.img, flags: d.flags ?? {}, getFlag: (s, k) => d.flags?.[s]?.[k], toObject: () => JSON.parse(JSON.stringify(d)),
  system: { ...d.system, traits: new Set(d.system.traits ?? []), versions: d.system.versions ?? [] } });
for (const p of ["actions", "features", "classes"]) for (const f of fs.readdirSync(path.join(dir, p))) { const j = JSON.parse(fs.readFileSync(path.join(dir, p, f))); if (!j.system) continue; byUuid[`Compendium.twod12.${p}.Item.${j._id}`] = asItem(`Compendium.twod12.${p}.Item.${j._id}`, j); }
const all = Object.values(byUuid);
globalThis.fromUuid = async u => byUuid[u] ?? null;
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined, isGM: false }, items: [],
  packs: [{ documentName: "Item", metadata: { packageName: "twod12" }, getIndex: async () => all.map(d => ({ _id: d.uuid, uuid: d.uuid, type: d.type, system: d.system })), getDocument: async u => byUuid[u] }] };
globalThis.document = { createElement: () => ({ className: "", innerHTML: "" }) };   // the class window builds its HTML in an element
const { TWOD12 } = await import(R + "module/config.mjs");
const OL = await import(R + "module/outline.mjs"), CW = await import(R + "module/createwin.mjs"), CH = await import(R + "module/choiceswin.mjs");
const { stageBandModel } = await import(R + "module/pcsheet.mjs"), { nextLevels } = await import(R + "module/sheetmodel.mjs");
const { classTrack } = await import(R + "module/modifiers.mjs");
const { buildSoloCard } = await import(R + "module/actioncard.mjs");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sg = n => (n >= 0 ? `+${n}` : `−${-n}`), L = TWOD12.attributes, SIZE = ["", "Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan"];

/** A pregen as the sheet needs it: its items (with getFlag), its folk and class. level: shown at that level (a look at the folded levels). */
function actorOf(file, level) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, "pcs", file)));
  const items = j.items.map(d => asItem(`Actor.${j._id}.Item.${d._id}`, d));
  const itemTypes = {}; for (const i of items) (itemTypes[i.type] ??= []).push(i);
  return { id: j._id, name: j.name, type: "character", system: { ...j.system, level: level ?? j.system.level }, items, itemTypes: new Proxy(itemTypes, { get: (t, k) => t[k] ?? [] }) };
}
/** The Build tab's HTML: what pcsheet.mjs pcModel hands outline.mjs, from the pregen's data (its numbers counted here, the sheet takes them from the actor). */
async function buildTab(a, { open = "" } = {}) {
  const sp = a.itemTypes.folk[0], cls = a.itemTypes.class[0], s = a.system, lv = s.level, ssys = sp.system, csys = cls.system, levels = csys.levels ?? [];
  const side = s.healthHigh === "resolve", hi = Math.max(ssys.vigor, ssys.resolve), lo = Math.min(ssys.vigor, ssys.resolve);
  const fb = ssys.pickHealth ? ((s.folkHigh || s.healthHigh) === "resolve" ? [lo, hi] : [hi, lo]) : [ssys.vigor, ssys.resolve];
  const t = classTrack({ high: csys.modHigh, low: csys.modLow, order: csys.modOrder, lead: csys.modPriority === "power" ? "power" : "weapon", stage: 0, cap: TWOD12.modCap });
  const folkAt = ssys.pickTwo ? [...(ssys.chosen ?? [])].map(k => `${L[k]} +1`) : Object.entries(ssys.attributes ?? {}).filter(([, v]) => v).map(([k, v]) => `${L[k]} ${sg(v)}`);
  const folk = { name: sp.name, at: folkAt.join(", "), st: [["Vigor", sg(fb[0]), "v"], ["Resolve", sg(fb[1]), "r"], ["Speed", String(ssys.speed)], ["Reach", String(ssys.reach)], ["Size", SIZE[ssys.size ?? 3]], ["Steady", String(Number(ssys.steadiness) || 0)]] };
  const cl = { name: cls.name, at: (csys.chosenAttrs ?? []).map(k => `${L[k]} +1`).join(", "), st: [["Vigor", String(side ? csys.healthLow : csys.healthHigh), "v"], ["Resolve", String(side ? csys.healthHigh : csys.healthLow), "r"],
    ["Arms", sg(t.weapon)], ["Power", sg(t.power)], ["Rally", String(csys.rallyMod ?? 0)], ["Armor", TWOD12.armorTrainings[csys.armorTraining] ?? "—"]] };
  const cards = a.items.filter(i => ["action", "feature", "talent"].includes(i.type));
  const orow = it => { const f = it.type === "action" ? (it.system.reaction ? it.system.frequency : it.system.frequency) : ""; return { id: it.id, name: it.name, img: it.img, fqKey: f || "none", fq: it.type === "action" && f && f !== "none" ? (TWOD12.frequencies[f] ?? "") : "", sub: it.type === "talent" && it.system.group === "skill" ? (it.system.theme ?? "") : "" }; };
  const fl = i => i.flags?.twod12 ?? {};
  const filled = new Set(cards.map(i => fl(i).slot).filter(Boolean)), emptySlots = [];
  levels.forEach((l, k) => { if (k + 1 <= lv) for (const x of l.sections ?? []) if (x.kind === "talent") for (let n = 0; n < Math.max(1, x.pick || 1); n++) { const key = `class:${k + 1}:${x.id}:${n}`; if (!filled.has(key)) emptySlots.push(key); } });
  const outline = OL.buildOutline({ level: lv, levels, picks: cls.getFlag("twod12", "classPicks") ?? {}, folk, cls: cl, emptySlots, items: cards.map(i => ({ id: i.id, type: i.type, flags: fl(i), row: orow(i) })) });
  const og = new Map();
  for (const it of cards.filter(i => i.type !== "action" || i.system.category === "talent")) {
    const f = fl(it);
    if (outline.placed.has(it.id) || f.featureId || f.talentId || f.weaponId || f.inlineOf || f.basic || (f.grantedBy === "class" && f.classLevel)) continue;
    const label = it.type === "talent" && it.system.group === "skill" ? "Skill Talent" : it.type === "talent" || it.system.category === "talent" ? (f.slot ? "Talent" : "Extra Talent") : f.grantedBy === "folk" ? "Folk" : "Feature";
    (og.get(label) ?? og.set(label, []).get(label)).push(orow(it));
  }
  const openId = cards.find(i => i.name === open)?.id;
  let html = OL.buildTabHtml({ ...outline, other: [...og].map(([label, rows]) => ({ label, rows })), next: nextLevels(lv, levels, null), fold: {} }, { open: new Set(openId ? [openId] : []) });
  if (openId) html = html.replace(new RegExp(`(data-item-id="${openId}"[\\s\\S]*?<div class="ar-card[^"]*"[^>]*>)`), `$1${await buildSoloCard(cards.find(i => i.id === openId))}`);
  const b = stageBandModel(lv);
  const band = `<div class="bt-stage"><div class="bt-st1"><div class="bt-stt"><span class="bt-stw">Stage</span> <span class="bt-stn">${b.n}</span></div><div class="bt-sts"><span>${b.levels}</span><span class="bt-q">${b.next}</span></div>`
    + `<span class="bt-lvc"><span class="bt-lvw">Level <b>${b.lv}</b></span><button type="button" class="bt-btn">Change level</button></span></div>`
    + `<div class="bt-ladder">${b.ladder.map(g => `<div class="bt-lg${g.on ? " on" : ""}${g.first ? " first" : ""}"><span class="bt-cells">${g.cells.map(c => `<i class="${c.cls}">${c.n}</i>`).join("")}</span><small>${g.label}</small></div>`).join("")}</div></div>`;
  const slots = emptySlots.map(k => `<div class="tfslot talentslot" data-slot="${k}"><i class="fa-solid fa-plus"></i> Drop a Talent here</div>`).join("");
  return `<div class="application sheet twod12 twod12-actor" style="width:${640}px"><section class="window-content"><div class="twod12 sheet pcs ps2"><div class="tab active" data-tab="build" style="padding:10px 14px"><div class="ps-stack">${band}${html}<div class="flist">${slots}<div class="tfslot talentslot extra"><i class="fa-solid fa-plus"></i> Drop an extra Talent here (the GM's)</div></div></div></div></div></section></div>`;
}
const win = (cls, w, title, html) => `<div class="application ${cls}" style="width:${w}px"><header class="window-header pv-bar">${esc(title)}</header><section class="window-content">${html}</section></div>`;
/** The Choices window on a pregen (choiceswin.mjs gatherChoices, as the Build tab's button opens it). */
async function choices(a, { level = 1, step, gm = false, cls = null, w = 860, acts = [] } = {}) {
  game.user.isGM = gm;
  const g = await CH.gatherChoices(a, { level, cls });
  if (step !== undefined) g.st.step = step;
  for (const x of acts) g.st = CW.crAct(g.src, g.st, ...x);
  return win("crwin chwin", w, `${a.name.replace(/\s*\(.*$/, "")}: choices`, CH.choicesHtml(g.src, g.st, g.v));
}
/** The creation window on its Level 1 step, a folk and a class chosen, then the clicks given. */
let SRC;
async function creation(folk, cls, acts = [], w = 860) {
  SRC ??= await CW.gatherCreate();
  let st = CW.crState(SRC);
  st = CW.crAct(SRC, st, "folk", SRC.folks.find(f => f.name === folk).uuid); st = CW.crAct(SRC, st, "cls", SRC.classes.find(c => c.name === cls).uuid); st = CW.crAct(SRC, st, "step", "2");
  for (const x of acts) st = CW.crAct(SRC, st, ...(typeof x === "function" ? x(SRC, st) : x));
  return win("crwin", w, "New character", CW.crHtml(SRC, st));
}
const u = n => all.find(d => d.name === n).uuid;
/** The class window on a level (classwindow.mjs ClassWindow: its own HTML), then the clicks given ({ data-* } of the button clicked). */
const KW = await import(R + "module/classwindow.mjs"), CS = await import(R + "module/classsheet.mjs");
async function classWin(name, level, clicks = [], { adding = false, actor = null, w = 1000 } = {}) {
  const c = all.find(d => d.type === "class" && d.name === name), sys = c.toObject().system;
  const win = new KW.ClassWindow({ name, img: c.img, cls: sys, level, adding, owned: [], priorAttrs: [], data: await KW.gather(sys, level), resolve() {}, actor });
  win.render = () => {};
  const secs = sys.levels[level - 1].sections, enc = secs.find(x => x.kind === "items" && x.mode === "choice"), tal = secs.find(x => x.kind === "talent"), mdl = win._model();
  clicks = clicks.map(d => (typeof d === "function" ? d() : d)).map(d => (d.pick === "ENC" ? { pick: enc?.id, uuid: enc?.items?.[0] } : d.pick === "TAL" ? { pick: tal?.id, uuid: mdl.sections.find(x => x.s === tal)?.list?.[0] } : d)).filter(d => !("pick" in d) || (d.pick && d.uuid));
  for (const d of clicks) win._click({ target: { closest: () => ({ dataset: d, disabled: false }) } });
  const el = await win._renderHTML();
  return win2("classwin", w, `Class: ${name}`, `<div class="${el.className}">${el.innerHTML}</div>`);
}
const win2 = (cls, w, title, html) => `<div class="application twod12 ${cls}" style="width:${w}px"><header class="window-header pv-bar">${esc(title)}</header><section class="window-content">${html}</section></div>`;
/** The Class item sheet (classsheet.mjs classHtml) on a level, a card open. */
async function classSheet(name, level, open = "", edit = false) {
  const c = all.find(d => d.type === "class" && d.name === name), sys = c.toObject().system, { sectionUuids } = await import(R + "module/classlevels.mjs");
  const us = [...new Set((sys.levels ?? []).flatMap(l => (l.sections ?? []).flatMap(sectionUuids)))];
  const bar = x => { const d = byUuid[x]; if (!d) return { uuid: x, name: "(missing item)", cost: "", fq: "", fqWord: "", missing: true };
    if (d.type !== "action") return { uuid: x, name: d.name, cost: "Passive", fq: "", fqWord: "" };
    const aps = [...new Set((d.system.versions ?? []).map(v => Number(v.ap) || 0))].sort((a, b) => a - b), fq = d.system.frequency && d.system.frequency !== "none" ? d.system.frequency : "";
    return { uuid: x, name: d.name, cost: aps.map(a => `${a}${d.system.reaction ? "R" : " AP"}`).join(" or "), fq, fqWord: fq ? (TWOD12.frequencies[fq] ?? "") : "" }; };
  const m = CS.classModel(sys, { name, edit, canEdit: true, level, open: open ? u(open) : "", infos: Object.fromEntries(us.map(x => [x, bar(x)])), card: open ? await buildSoloCard(byUuid[u(open)]) : "", hookCards: [] });
  return win2("sheet item", 760, name, `<div class="twod12 sheet item is-sheet${edit ? " editing" : ""}">${CS.classHtml(m)}</div>`);
}
const ragde = () => actorOf("ragde-level-1.pc.json"), aveline = lv => actorOf("aveline-level-1.pc.json", lv);
const noClass = a => { const b = { ...a, items: a.items.filter(i => i.type === "folk" || fl0(i).grantedBy === "folk") }; const t = {}; for (const i of b.items) (t[i.type] ??= []).push(i); b.itemTypes = new Proxy(t, { get: (o, k) => o[k] ?? [] }); return b; };
const fl0 = i => i.flags?.twod12 ?? {};
const kin = all.find(d => d.type === "class" && d.name === "Kineticist");
const pages = {
  "1-build-ragde": await buildTab(ragde(), { open: "Fault Line" }),
  "2-build-aveline": await buildTab(aveline()),
  "2-build-aveline-level2": await buildTab(aveline(2)),
  "3-choices-level1-built": await choices(ragde()),
  "3-choices-level1-built-640": await choices(ragde(), { w: 640 }),
  "3-choices-folk-built": await choices(ragde(), { step: 0 }),
  "3-choices-folk-built-gm": await choices(ragde(), { step: 0, gm: true }),
  "3-choices-class-built": await choices(ragde(), { step: 1 }),
  "3-choices-folk-new": await choices(noClass(ragde()), { cls: kin, step: 0 }),
  "3-choices-class-new": await choices(noClass(ragde()), { cls: kin, step: 1 }),
  "3-choices-level1-new": await choices(noClass(ragde()), { cls: kin, step: 2, acts: [["gmode", "kin1gates", "dual"], ["ggroup", "kin1gates", "earth"], ["ggroup", "kin1gates", "fire"], ["pick", "kin1gates", u("Fault Line")]] }),
  "3-choices-level1-new-640": await choices(noClass(ragde()), { cls: kin, step: 2, w: 640, acts: [["gmode", "kin1gates", "dual"], ["ggroup", "kin1gates", "earth"], ["ggroup", "kin1gates", "fire"], ["pick", "kin1gates", u("Fault Line")]] }),
  "3-choices-aveline-level1": await choices(aveline()),
  "3-choices-aveline-level2": await choices(aveline(2), { level: 2 }),
  "5-classwin-paladin-level2": await classWin("Paladin", 2, [], { actor: aveline(2) }),
  "5-classwin-paladin-level2-chosen": await classWin("Paladin", 2, [d => ({ pick: "ENC", uuid: "FIRST" }), d => ({ pick: "TAL", uuid: "FIRST" })], { actor: aveline(2) }),
  "5-classwin-archer-level2": await classWin("Archer", 2, [d => ({ pick: "ENC", uuid: "FIRST" })]),
  "5-classwin-kineticist-level1": await classWin("Kineticist", 1, [{ gmode: "kin1gates", v: "dual" }, { ggroup: "kin1gates", v: "earth" }, { ggroup: "kin1gates", v: "fire" }, { gitem: "kin1gates", v: u("Fault Line") }], { adding: true }),
  "5-classwin-kineticist-level1-empty": await classWin("Kineticist", 1, [], { adding: true }),
  "6-class-sheet-kineticist": await classSheet("Kineticist", 1, "Fault Line"),
  "6-class-sheet-kineticist-edit": await classSheet("Kineticist", 1, "", true),
  "4-creation-kineticist-empty": await creation("Human", "Kineticist"),
  "4-creation-kineticist-single-earth": await creation("Human", "Kineticist", [["gmode", "kin1gates", "single"], ["ggroup", "kin1gates", "earth"], ["pick", "kin1gates", u("Fault Line")], ["pick", "kin1gates", u("Stonebind Grit")]]),
  "4-creation-kineticist-quick": await creation("Human", "Kineticist", [["quick"], ["step", "2"]]),
  "7-magic-creation-sorcerer": await creation("Human", "Sorcerer: Fire Bloodline", [["mrank", "school", "evocation", "1"], ["mspell", u("Fire Bolt")], ["step", "3"]]),
  "7-magic-creation-witch-quick": await creation("Human", "Witch", [["quick"], ["step", "3"]]),
  "7-magic-choices-witch": await choices(noClass(ragde()), { cls: all.find(d => d.type === "class" && d.name === "Witch"), step: 3, acts: [["mrank", "path", "astral", "1"], ["mrank", "school", "enchantment", "1"]] }),
  "4-creation-paladin": await creation("Dwarf", "Paladin", [["pick", "pal1hall", u("Binding Light")]]),
  "4-creation-paladin-folk": await creation("Dwarf", "Paladin", [["step", "0"]]),
  "4-creation-paladin-class": await creation("Dwarf", "Paladin", [["step", "1"]]),
  "4-creation-paladin-skills": await creation("Dwarf", "Paladin", [["step", "3"]])
};
fs.mkdirSync(OUT, { recursive: true });
const rel = path.relative(OUT, SYS).split(path.sep).join("/"), css = JSON.parse(fs.readFileSync(path.join(SYS, "system.json"))).styles;
const page = (name, body) => `<!doctype html><html class="twod12-type"><head><meta charset="utf-8"><title>${name}</title>${css.map(c => `<link rel="stylesheet" href="${rel}/${c}">`).join("")}
<style>body { margin: 0; padding: 16px; background: var(--ui-bg); font-family: var(--ui-font-body); } .application { position: static; display: block; background: var(--ui-panel); border: 1px solid var(--ui-border); color: var(--ui-ink); } .pv-bar { padding: 5px 10px; font-size: 12.5px; color: var(--ui-mute); border-bottom: 1px solid var(--ui-border); }
.tab[data-tab="build"] { display: block; }</style></head><body class="theme-dark">${body.replaceAll("systems/twod12/", rel + "/").replace(/<img class="ol-pic" src="icons\/[^>]*>/g, '<span class="ol-pic none" aria-hidden="true"></span>').replace(/<img src="icons\/[^>]*>/g, "")}</body></html>`;
for (const [n, b] of Object.entries(pages)) fs.writeFileSync(path.join(OUT, `${n}.html`), page(n, b));
console.log(`${Object.keys(pages).length} pages in ${OUT}`);
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch (e) { console.log("Playwright is not installed: no screenshots."); process.exit(0); }
const br = await chromium.launch();
for (const theme of ["dark", "light"]) {
  const pg = await br.newPage({ viewport: { width: 1060, height: 900 }, deviceScaleFactor: 2 });
  pg.on("console", m => { if (m.type() === "error") console.log("console error:", m.text().slice(0, 200)); });
  for (const n of Object.keys(pages).filter(n => !process.argv[2] || n.startsWith(process.argv[2]))) {
    await pg.goto(`file://${OUT}/${n}.html`);
    await pg.evaluate(t => { document.body.className = `theme-${t}`; for (const a of document.querySelectorAll(".application")) a.classList.add(`theme-${t}`); }, theme);
    await pg.waitForTimeout(150);
    const bad = await pg.evaluate(() => { const out = []; for (const w of document.querySelectorAll(".application")) { const edge = w.getBoundingClientRect().right; if (w.scrollWidth > w.clientWidth + 1) out.push("scrolls sideways");
      for (const e of w.querySelectorAll("*")) { if (!e.offsetParent || e.closest("svg")) continue; if (e.getBoundingClientRect().right > edge + 0.5) out.push(`past the edge: ${e.className} "${e.textContent.slice(0, 24)}"`); }
      for (const r of w.querySelectorAll(".ol-r")) { if (r.querySelector(".cost, .ps-pill") || /Passive|\bAP\b/.test(r.textContent)) out.push(`a cost in a row: ${r.textContent.trim()}`); const i = r.querySelector("img.ol-pic"); if (i && i.offsetParent && !i.naturalWidth) out.push(`no picture: ${r.textContent.trim()}`); } } return out.slice(0, 6); });
    if (bad.length) console.log(`${n} (${theme}):`, bad.join(" | "));
    await (await pg.$(".application")).screenshot({ path: path.join(OUT, `${n}-${theme}.png`) });
  }
  await pg.close();
}
await br.close();
