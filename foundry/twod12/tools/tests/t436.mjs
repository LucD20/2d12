// Run with: node tools/tests/run.mjs (or node tools/tests/t436.mjs)
// v0.0.662 (the sheets pass, item 3; foundry/mockups/skills-tab/skills-A.html; Lucas's answers in its brief.md; book, Chapter 11, Skills): the PC
// sheet's Skills tab (module/skillstab.mjs). Durgan (level 1) from the packs (build them first): the twelve rows and their totals, Knowledge and general
// knowledge, the points and the cap, the steppers' rules, the lock on Edit (Stage 0 on a Rest, before the class, a GM), no hover text, no hex; wiring.
globalThis.foundry ??= { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
const ROOTURL = new URL("../../", import.meta.url).href;
const K = await import(ROOTURL + "module/skillstab.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const strip = h => h.replace(/<[^>]*>/g, " ").replace(/&middot;/g, "·").replace(/&minus;/g, "−").replace(/\s+/g, " ").trim();
const pcs = {};
for (const f of fs.readdirSync(new URL("packs/_source/pcs/", ROOTURL))) { const j = JSON.parse(fs.readFileSync(new URL(`packs/_source/pcs/${f}`, ROOTURL))); pcs[j.name] = j; }
for (const n of Object.keys(pcs).sort()) console.log(`${n}: skills ${JSON.stringify(pcs[n].system.skills)} | Knowledge +${pcs[n].system.knowledge?.value} (${(pcs[n].system.knowledge?.subjects ?? []).join("; ")})`);
// Durgan's Attributes as the sheet computes them (Dwarf + Paladin choices: t227 is the net for that)
const sys = { ...pcs["Durgan (level 1)"].system, attributes: { body: 2, mind: 2, appeal: -1, instinct: 1 } };
const m = K.skillsModel(sys), h = K.skillsHtml(m), t = strip(h);
console.log("--- Durgan, read:", t.slice(0, t.indexOf("Athletics")));
for (const r of m.rows) console.log(`  ${r.label}: ${r.pts} | ${r.totals.map(x => `${x.l} ${x.v}`).join(", ")}`);
console.log("  Knowledge:", m.knowledge.v, m.knowledge.totals.map(x => `${x.l} ${x.v}`).join(", "), "|", m.knowledge.subjects.join(" · "), "| general knowledge: Mind", m.general.v);
console.log("totals are Check buttons:", (h.match(/data-action="rollSkill"/g) ?? []).length, "| read mode has no stepper or field:", !/stepSkill|<input/.test(h), "| no hover text:", !/data-tooltip|\stitle="/.test(h), "| no hex:", !/#[0-9a-f]{3,6}\b/i.test(h), "| arts:", m.arts.map(a => a.level).join(" "), "| no Skill Talent yet:", t.includes("No Skill Talent yet."));
const e = K.skillsHtml(K.skillsModel(sys, { edit: true }));
console.log("--- Edit: steppers", (e.match(/data-action="stepSkill"/g) ?? []).length, "| + off with every point spent:", (e.match(/data-d="1" disabled/g) ?? []).length, "of 13 | subjects as fields:", (e.match(/data-subject=/g) ?? []).length, "| Done:", e.includes(">Done<"));
console.log("Edit refused when locked:", !K.skillsHtml(K.skillsModel(sys, { edit: true, lock: "x" })).includes("stepSkill"), "| no Edit button when locked:", !K.skillsHtml(K.skillsModel(sys, { lock: "x" })).includes("toggleSkills"));
console.log("--- points and cap by level:", [1, 2, 3, 4, 5, 11, 12, 15].map(l => `${l}: ${K.skillPoints(l)} pts, cap +${K.skillCap(l)}`).join(" | "));
console.log("spent:", K.pointsSpent(sys), "| with Knowledge +3:", K.pointsSpent({ ...sys, knowledge: { value: 3 } }));
const free = { ...sys, skills: { medicine: 2 } };
console.log("steps: Medicine up at the cap", K.stepSkill(free, "medicine", 1, 1), "| Craft up with a point left", K.stepSkill(free, "craft", 1, 1), "| Athletics up when all spent", K.stepSkill(sys, "athletics", 1, 1),
  "| Medicine down", K.stepSkill(sys, "medicine", -1, 1), "| Athletics down at 0", K.stepSkill(sys, "athletics", -1, 1), "| Knowledge up at Stage 0 (its start is the cap)", K.stepSkill(free, "knowledge", 1, 1), "| Knowledge up at level 4", K.stepSkill(free, "knowledge", 1, 4), "| Knowledge down at +2", K.stepSkill(free, "knowledge", -1, 4));
console.log("--- the lock:");
for (const [w, o] of [["before the class", { hasClass: false }], ["Stage 0, no Rest", {}], ["Stage 0, after a Rest", { rested: true }], ["Stage 1, after a Rest", { stage: 1, rested: true }], ["a GM at Stage 2", { gm: true, stage: 2 }]]) console.log(`  ${w}:`, K.skillEditLock(o) || "free");
const ps = src("module/pcsheet.mjs"), as = src("module/actor-sheets.mjs"), tpl = src("templates/actor-sheet-pc.hbs"), css = src("styles/actor-sheets.css"), data = src("module/data.mjs");
console.log("--- wiring: the tab after Build:", ps.includes('["build", "Build", bad.length], ["skills", "Skills"]') && tpl.includes('data-tab="skills"'), "| its actions:", ["rollSkill", "stepSkill", "toggleSkills"].every(a => as.includes(`${a}: CharacterSheet.${a}`)),
  "| a total opens the Check window (askRoll) with that Attribute:", /static async rollSkill[\s\S]*?askRoll\(this\.actor, \{ title: label, attrKey: attr/.test(as), "| Knowledge in the data:", data.includes("knowledge: new SchemaField({ value: int(2, 0)"), "| CSS in its owner:", css.includes(".skt .sk-r {") && !css.includes("important"));
