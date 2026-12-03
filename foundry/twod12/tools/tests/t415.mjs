// Run with: node tools/tests/run.mjs (or node tools/tests/t415.mjs)
// v0.0.642 (Lucas's pick on the action-groups mockup: "A for HUD and sheet, but no class, just Weapon and Spell. Ones that dont have anything,
// just leave as no category"): inside each Frequency, the ungrouped Actions (no word), then "Spells", then "Weapon".
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
const SM = await import(ROOTURL + "module/sheetmodel.mjs");
const HV = await import(ROOTURL + "module/hudview.mjs");
console.log("--- 1. the group of an Action");
const g = a => SM.actionGroup(a) || "(none)";
console.log("Weapon Attack:", g({ basicKey: "basicWeaponAttack", traits: new Set(["weapon", "strike"]) }));
console.log("Circling Shot (a Technique):", g({ category: "Weapon Technique", traits: new Set(["weapon", "strike"]) }));
console.log("Quick Shots ([Weapon], a class card):", g({ category: "Archer", traits: new Set(["weapon", "strike", "archer"]) }));
console.log("Blood Bloom ([Spell] [Innate]):", g({ traits: new Set(["spell", "innate", "sorcerer"]) }), "| an array of traits:", g({ traits: ["spell"] }));
console.log("Judge (nothing):", g({ traits: new Set(["paladin"]) }), "| no data:", g());
console.log("--- 2. the rows in their groups");
const rows = [{ name: "Fire Bolt", grp: "spell" }, { name: "Weapon Attack", grp: "weapon" }, { name: "Quick Shots", grp: "" }, { name: "Cinder Stride", grp: "spell" }, { name: "Judge", grp: "" }];
console.log(SM.groupRows(rows).map(r => `${r.gw ? `[${r.gw}] ` : ""}${r.name}`).join(" | "));
console.log("only ungrouped: no word:", SM.groupRows([{ name: "a", grp: "" }]).every(r => !r.gw), "| only Weapon: the word:", SM.groupRows([{ name: "w", grp: "weapon" }])[0].gw);
console.log("new objects:", SM.groupRows(rows)[0] !== rows.find(r => r.name === "Quick Shots"), "| empty:", SM.groupRows([]).length);
console.log("--- 3. the HUD column");
const html = HV.colsHtml([{ key: "atwill", label: "At will", fq: "x", lines: SM.groupRows([{ id: "1", name: "Weapon Attack", grp: "weapon", stamps: [] }, { id: "2", name: "Fire Bolt", grp: "spell", stamps: [] }]) }]);
console.log("words in order:", [...html.matchAll(/class="hb-gw">([^<]+)</g)].map(m => m[1]).join(", "), "| Spells before its line:", html.indexOf(">Spells<") < html.indexOf("Fire Bolt"));
console.log("--- 4. the wiring");
const hud = src("module/hud.mjs"), pc = src("module/pcsheet.mjs");
console.log("HUD: the Actions tab grouped:", hud.includes("colsOf(act, { grouped: true })"), "| Granted not:", hud.includes('grouped && k !== "granted"'), "| Reactions not:", hud.includes('tab === "rx" ? colsOf(rx)'));
console.log("sheet: the Frequencies only:", pc.includes('["round", "turn", "encounter", "daily", "atwill"].includes(k) ? groupRows(secRows[k], grpOf)'));
console.log("template:", src("templates/actor-sheet-pc.hbs").includes('{{#if gw}}<div class="ps2-gw">{{gw}}</div>{{/if}}'));
console.log("styles: the quiet ink:", /\.hb-gw \{[^}]*color: var\(--ui-mute\)/.test(src("styles/hud.css")), /\.ps2-gw \{[^}]*color: var\(--ui-mute\)/.test(src("styles/actor-sheets.css")));
