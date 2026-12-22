// Run with: node tools/tests/run.mjs (or node tools/tests/t439.mjs)
// v0.0.665 (the sheets pass, item 5: the NPC Builder remade; foundry/mockups/npc-builder/builder.html, the remake, Lucas's answers in its brief.md;
// book, Chapter 14): the Builder tab (module/npcbuildertab.mjs) on the Orc Warrior from the content: the ratings rows (the lit cell, the CV column),
// a value of the GM's own (no cell lit, the CV still moved), a typed CV ("Computed N"), a Minion (Ticks, no Health presets), the fights line, the
// notes, Assess with several skills and any DC, the stat block's lines (Hurts, Weak spot, Danger), no hover text and no hex; the wiring.
const R = new URL("../../", import.meta.url).href;
const F = class { constructor(...a) { this.a = a; } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F } },
  applications: { api: { ApplicationV2: class {} } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.game = { settings: { get: () => false }, user: {} }; globalThis.Hooks = { on() {} }; globalThis.CONFIG = { statusEffects: [] };
const fs = await import("node:fs"), src = f => fs.readFileSync(new URL(f, R), "utf8");
const { NpcData } = await import(R + "module/data.mjs");
const T = await import(R + "module/npcbuildertab.mjs");
const C = await import(R + "tools/content.mjs");
const derive = sys => { const m = Object.create(NpcData.prototype); Object.assign(m, { level: 1, damage: { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 }, bodyWounds: 0, mindWounds: 0, reachBase: 1, steadiness: 0, size: 3, ticks: 3, parent: { type: "npc", items: [], itemTypes: { armor: [] } } }, structuredClone(sys)); m.prepareDerivedData(); return m; };
const orcSrc = C.actors.find(a => a.name === "Orc Warrior");
const items = orcSrc.items.filter(i => !i.flags?.twod12?.basic && (i.type === "action" || i.type === "feature")).map(i => ({ id: i._id, name: i.name, kind: i.type === "feature" ? "feature" : i.system.reaction ? "reaction" : i.system.basicAttack ? "basic" : "action", frequency: i.system.frequency ?? "", freqLabel: i.system.frequency ?? "", ap: Math.max(0, ...(i.system.versions ?? []).map(v => Number(v.ap) || 0)), cost: "" }));
const show = m => m.rows.map(r => `${r.label} ${r.value} [${r.cells.map(c => `${c.on ? "*" : ""}${c.text}`).join(" ")}] ${r.pct || "0"}`).join(" | ");
console.log("--- the Orc Warrior (Standard, Health 50: 31 / 19)");
const orc = derive(orcSrc.system), m = T.nbModel(orc, { name: "Orc Warrior", items });
console.log(show(m)); console.log(`CV ${m.cv} (computed ${m.cvComputed}, typed ${m.cvTyped}) | ${m.rankLabel}, ${m.ap} AP | fights ${m.fights.map(f => `${f.n}: ${f.score} ${f.band}`).join(", ")}`);
console.log(`Attributes ${m.attrs.map(a => `${a.label} ${a.v}`).join(", ")} (${m.sum} in all) | notes ${JSON.stringify(m.notes)} | Weak spot ${m.weak} | Danger ${m.danger.join(" > ")} | Hurts: ${m.hurts}`);
console.log("--- Health 56 (the GM's own), Speed 9, Body +4, Arms +3: no cell lit for Health, the CV still moves, two notes");
const m2 = T.nbModel(derive({ ...orcSrc.system, vigor: 35, resolve: 21, speed: 9, arms: 3, attributes: { ...orcSrc.system.attributes, body: 4 } }), { name: "Orc", items });
console.log(show(m2)); console.log(`CV ${m2.cv} | notes ${JSON.stringify(m2.notes)}`);
console.log("--- a typed CV: the field shows it, \"Computed N\" gives the computed one back");
const m3 = T.nbModel(derive({ ...orcSrc.system, cvTyped: 130 }), { name: "Orc", items }), f3 = T.nbFormHtml(m3);
console.log(`CV ${m3.cv} | the button: ${f3.includes('data-action="nbCvAuto">Computed 100</button>')} | the field: ${f3.includes('data-nbf="cv" value="130"')} | no button when computed: ${!T.nbFormHtml(m).includes("nbCvAuto")}`);
console.log("--- the Goblin Sneak (a Minion): Ticks, no Health presets");
const gob = C.actors.find(a => a.name === "Goblin Sneak"), mg = T.nbModel(derive(gob.system), { name: gob.name });
console.log(show(mg)); console.log(`CV ${mg.cv} | Ticks row: ${T.nbFormHtml(mg).includes('name="system.ticks"')} | no Health field: ${!T.nbFormHtml(mg).includes('data-nbf="health"')} | fights ${mg.fights.map(f => `${f.n}: ${f.score} ${f.band}`).join(", ")}`);
console.log("--- Assess: several skills, any DC");
const ma = T.nbModel(derive({ ...orcSrc.system, assess: { skills: [{ key: "survival", dc: 13 }, { key: "religion", dc: 15 }], dc: 13 } }), { name: "Orc" }), ah = T.nbAssessHtml(ma), ph = T.nbPreviewHtml(ma, "<p>Orcs fight harder once they bleed.</p>");
console.log(`chips: ${ma.skills.map(x => x.label).join(", ")} | a DC for each skill (v0.0.671): ${ah.includes('data-nbf="skilldc" data-k="religion" value="15"')} ${ah.includes('data-k="survival" value="13"')} | the stat block: ${/Survival <b>DC 13<\/b>, Religion <b>DC 15<\/b> &middot; with Mind or Instinct/.test(ph)} | Common knowledge formatted: ${ph.includes("<p>Orcs fight harder once they bleed.</p>")}`);
console.log("--- the HTML");
const f = T.nbFormHtml(m), p = T.nbPreviewHtml(m, ""), all = f + p + T.nbAssessHtml(m);
console.log("the rank buttons:", (f.match(/data-action="nbRank"/g) ?? []).length, "| the cells:", (f.match(/data-action="nbCell"/g) ?? []).length, "| Moderate lit for Health:", f.includes('data-k="health" data-v="1" aria-pressed="true"'),
  "| Damage a choice, no dice:", /class="nb-dseg">.*?aria-pressed="false"[^>]*>Low<.*?aria-pressed="true"[^>]*>Moderate</.test(f) && !/\d+d\d+/.test(f)   /* v0.0.675 (mockup B): the cells, Moderate lit */, "| the add line (Resistance, Weakness, Immunity):", ["resist", "weak", "immune"].every(k => f.includes(`data-action="addDmgMod" data-kind="${k}"`)) && f.includes('class="nb-rwadd"'));
console.log("the Actions list (Open, a cross) and the drop line:", f.includes('data-action="nbOpen"') && f.includes('data-action="nbDel"') && f.includes('class="nb-drop"'), "| + Add:", f.includes('data-action="nbAdd"'),
  "| the plate in the rank's color:", p.includes('class="nb-plate rk-standard"'), "| the four Assess groups:", ["Hurts", "Guard", "Weak spot", "Danger"].every(w => p.includes(`<dt>${w}</dt>`)));
console.log("no hover text:", !/data-tooltip|title="/.test(all), "| no hex:", !/#[0-9a-f]{3,6}\b/i.test(all.replace(/&#\d+;/g, "")), "| icon buttons labelled:", (all.match(/<button[^>]*>&times;<\/button>/g) ?? []).every(b => b.includes("aria-label")));
console.log("--- the wiring");
const sh = src("module/actor-sheets.mjs"), tpl = src("templates/actor-sheet-pc.hbs");
console.log("the sheet's actions:", ["nbRank", "nbCell", "nbCvAuto", "nbAdd", "nbOpen", "nbDel", "nbSkillDel"].every(k => sh.includes(`${k}: NpcSheet.${k}`) && sh.includes(`static async ${k}(`)),
  "| the old ones gone:", !/setNpcPreset|setRating|setNbVs|static async setRole/.test(sh), "| Health and the CV fields:", sh.includes('nb.querySelectorAll("input[data-nbf]")'), "| the window stays as it is, the stat block by Preview (v0.0.921):", !sh.includes("_nbWidth") && sh.includes("static nbPreview("));
console.log("the template: the form, Common knowledge in Foundry's editor (toggled), the stat block:", tpl.includes("{{{pc.builder.form}}}") && tpl.includes('{{formInput notesFields.commonKnowledge enriched=notesEnriched.commonKnowledge value=system.commonKnowledge name="system.commonKnowledge" toggled=true}}') && tpl.includes("{{{pc.builder.preview}}}"),
  "| its enriched text:", sh.includes('"gmNotes", "commonKnowledge"].map'), "| an empty number field keeps its value:", sh.includes("a number field left empty keeps its value"));
console.log("the CSS (section 6c, actor-sheets.css):", src("styles/actor-sheets.css").includes("/* 6c. The NPC Builder tab (v0.0.665"), "| two columns when wide:", src("styles/actor-sheets.css").includes("@container (min-width: 840px)"));
