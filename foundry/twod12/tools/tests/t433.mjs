// Run with: node tools/tests/run.mjs (or node tools/tests/t433.mjs)
// v0.0.659 (the sheets pass, item 2, phase 4; foundry/mockups/folk-class-sheets/class.html; Lucas's answers 1, 3, 4, 6, 8 and 10): the Class item sheet
// as a printed stat block (module/classsheet.mjs on module/itemview.mjs). The three compendium classes (build the packs first): at a glance, the Stage
// table (Health steps "not written"), the rail of 15 (written or dimmed), the open level's groups and rows, the rows every class shares, the Escalation
// hook's line; Edit (the pairs, the steppers, "the high one is", the Health steps); the pair rule; no form field in read mode, no hover text, no hex; wiring.
globalThis.foundry ??= { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const C = await import(ROOTURL + "module/classsheet.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/&minus;/g, "−").replace(/&times;/g, "x").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const all = {};
for (const d of fs.readdirSync(new URL("packs/_source/", ROOTURL))) {
  const dir = new URL(`packs/_source/${d}/`, ROOTURL);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir)) if (f.endsWith(".json")) { const j = JSON.parse(fs.readFileSync(new URL(f, dir))); if (j._id) all[j._id] = j; }
}
const doc = u => all[String(u).split(".").pop()];
const info = u => { const d = doc(u); return d ? { uuid: u, name: d.name, cost: d.type === "action" ? "AP" : "Passive", fq: d.system?.frequency ?? "", fqWord: d.system?.frequency ?? "" } : { uuid: u, name: "(missing item)", missing: true }; };
const cls = Object.values(all).filter(d => d.type === "class").sort((a, b) => a.name.localeCompare(b.name));
console.log("classes:", cls.map(c => c.name).join(", "));
for (const c of cls) {
  const us = (c.system.levels ?? []).flatMap(l => (l.sections ?? []).flatMap(x => [...(x.items ?? []), ...(x.groups ?? []).flatMap(g => [...(g.grants ?? []), ...(g.items ?? [])])]));
  const infos = Object.fromEntries(us.map(u => [u, info(u)])), hookCards = us.map(doc).filter(Boolean).map(d => ({ name: d.name, rules: d.system?.rules ?? [] }));
  const m = C.classModel(c.system, { name: c.name, canEdit: true, infos, hookCards, open: us[0], card: "<div>CARD</div>" });
  const h = C.classHtml(m), t = strip(h);
  console.log(`--- ${c.name}`);
  console.log("glance:", t.slice(t.indexOf("at a glance") + 12, t.indexOf("By Stage")).trim());
  console.log("by Stage:"); for (const r of C.stageRows(c.system)) console.log(`  ${r.k}: ${r.cells.join(" | ")}`);
  console.log("rail:", m.rail.map(st => `S${st.n} ${st.written ? "written" : "not written"}: ${st.levels.map(l => `${l.n}${l.written ? "" : "°"}`).join(" ")}`).join(" / "));
  console.log("level 1:", t.slice(t.indexOf("Level 1 Stage 0") + 15, t.indexOf("From the rules")).trim());
  console.log("open card under its row:", h.includes('<li class="is-open"><div>CARD</div></li>'), "| read mode has no form field:", !/<input|<select|<textarea/.test(h), "| no hover text:", !/data-tooltip|title="/.test(h), "| no hex:", !/#[0-9a-f]{3,6}\b/i.test(h));
}
console.log("--- shared rows");
for (const n of [1, 2, 3, 4, 8, 15]) console.log(`  level ${n}:`, C.sharedRows({}, n).map(r => `${r.k} (${r.v})`).join("; "));
console.log("--- Edit (the Paladin)");
const pal = cls.find(c => c.name === "Paladin"), e = C.classHtml(C.classModel(pal.system, { name: pal.name, canEdit: true, edit: true, level: 2 }));
console.log("pairs as buttons:", (e.match(/data-action="setPair"/g) ?? []).length, "| steppers:", ["rallyMod", "speedMod", "modHigh", "modLow"].map(k => e.includes(`data-field="system.${k}"`)).join(" "), "| the high one is:", e.includes('data-field="system.modOrder"'), "| Health steps:", [1, 2, 3].every(n => e.includes(`name="system.stepHigh${n}"`) && e.includes(`name="system.stepLow${n}"`)), "| Add a group (v0.0.660, the Levels window retired):", e.includes('data-action="addGroup"'), "| Done:", e.includes(">Done<"));
const fields = [...e.matchAll(/<(?:input|select|textarea)[^>]* name="([^"]+)"/g)].map(x => x[1]);
console.log("each field once (v0.1.25: two fields of one name are sent as a list, and Foundry refused the whole change):", new Set(fields).size === fields.length, fields.includes("system.healthHigh"), fields.includes("system.healthLow"));
console.log("no Edit when it can't be edited:", !C.classHtml(C.classModel(pal.system, { name: pal.name, edit: true })).includes("toggleEdit"));
console.log("modText:", ["either", "weapon", "power"].map(o => C.modText({ modOrder: o, modHigh: 2, modLow: 1 })).join(" | "));
console.log("pairClick:", JSON.stringify(C.pairClick({ a: "body", b: "appeal" }, "mind")), JSON.stringify(C.pairClick({ a: "body", b: "appeal" }, "body")), JSON.stringify(C.pairClick({ a: "body", b: "" }, "mind")));
console.log("Health steps:", C.stageRows({ healthHigh: 30, stepHigh1: 6, stepHigh2: 6 })[1].cells.join(" | "));
const sheet = src("module/item-sheet.mjs"), tpl = src("templates/item-sheet.hbs"), css = src("styles/items-dialogs.css");
console.log("--- wiring: the sheet builds it:", sheet.includes("bookSheet: classHtml(m)"), "| actions:", ["pickLevel", "openCard", "setPair", "setField"].every(a => sheet.includes(`${a}: TwoD12ItemSheet.`)), "| the old Details tab gone:", !sheet.includes("_classContext") && !tpl.includes("isClass") && !tpl.includes("featuresList"), "| CSS in its owner:", css.includes(".is-sheet a.is-lv") && css.includes(".is-sheet table.is-st"));
