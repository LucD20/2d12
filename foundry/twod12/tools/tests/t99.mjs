// Run with: node tools/tests/run.mjs (or node tools/tests/t99.mjs)
// v0.0.415 (pack CL): templates/actor-sheet.hbs (unused since v0.0.291) is retired to foundry/deprecated/; this test's template checks read actor-sheet-pc.hbs, and a check that prints false was a piece of the old sheet's markup that the redesigned sheet (v0.0.289, v0.0.291) does its own way.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
// The Interrupt/Trigger line of a Reaction, the Fear trait, and the new fields (Tags, the reaction kind, Empowered and Enfeebled on effects).
globalThis.foundry = { utils: { deepClone: o => o, getRoute: p => "/" + p, escapeHTML: s => s } };
const C = await import(ROOTURL + "module/config.mjs");
console.log("--- the line on a Reaction's card");
const row = (kind) => C.metaRowHtml({ trigger: "A creature within 3 squares leaves a square during a Move Action", reactionKind: kind }).match(/<b>([^<]*)<\/b> ([^<]*)</);
for (const kind of ["interrupt", "trigger", "", undefined]) console.log(`kind ${JSON.stringify(kind)}`.padEnd(20), "->", row(kind)?.slice(1).join(" "));
console.log("no trigger, no line:", JSON.stringify(C.metaRowHtml({ reactionKind: "interrupt" }).includes("trgrow")));
console.log("--- the Fear trait");
const T = C.TWOD12;
console.log("in the trait list:", T.traits.fear, "| sorted among the others:", Object.values(T.traits).slice(0, 7).join(", "), "| help:", T.traitHelp.fear);
console.log("--- the fields and the sheets");
const read = p => fs.readFileSync(ROOT + p, "utf8");
const data = read("module/data.mjs"), item = (read("templates/item-sheet.hbs") + read("module/actionsheet.mjs")), fxs = read("module/fxsheet.mjs"), fxr = read("module/fxrules.mjs"), actor = read("templates/actor-sheet-pc.hbs");
const has = (s, t) => s.includes(t);
console.log("reaction kind (data):", has(data, 'reactionKind: choice({ interrupt: "Interrupt", trigger: "Trigger" }, "trigger")'), "| Tags (data):", has(data, "tags: new SetField("), "| Empowered as a number (a rolls rule's part; Enfeebled is gone):", has(fxr, 'part(x, "empowered", e => ({ amount: clamp(e.amount ?? 1, 1, 5) || 1 }))'));
console.log("reaction kind select (item sheet):", fs.readFileSync(ROOT + "module/fxreaction.mjs", "utf8").includes('seg("reactionKind"'), "| the Empowered input:", has(fxs, 'empowered: r => grid([["Empowered"'), "| no old checkbox:", !has(item, 'type="checkbox" data-sfield="{{i}}" data-field="empowered"'));
console.log("Tags input (NPC sheet):", has(actor, 'data-action="removeTag"') && has(actor, 'class="tagadd"'));
console.log("--- the compendium");
// v0.0.413: the Talents' items are in foundry/deprecated/ now
const DEP = k => JSON.parse(fs.readFileSync(ROOT + `../deprecated/compendium/${k}.json`, "utf8"));
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pack = name => DEP("actions").find(d => slug(d.name) === name).system;
// v0.0.234: Opportunity Attack is a Basic Action (pack R-core), read from the generated data, not the compendium.
const oa = (await import("./oa-card.mjs")).OA, cut = pack("cut-through");   // v0.0.407: the set-aside card
console.log("Opportunity Attack:", oa.reactionKind, "|", oa.triggerText, "| reaction:", oa.reaction);
console.log("Cut Through's Setup:", cut.setup.slice(0, 48));
const bl = DEP("effects").find(d => d.name === "Bloodlust").system.settings, fx = { ...bl.find(st => st.type === "boonbane"), empowered: bl.find(st => st.type === "damagestep")?.empowered };   // Empowered is its own setting since v0.0.126
console.log("Bloodlust (effect): Empowered", fx.empowered, "| Enfeebled", fx.enfeebled ?? "(none)", "| boons", fx.boons, "| for", JSON.stringify(fx.all));
