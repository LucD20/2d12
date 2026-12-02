// Run with: node tools/tests/run.mjs (or node tools/tests/t201.mjs)
// v0.0.262 (Lucas's test of v0.0.261: "I see no way to edit Zone (the placed area)"): the Zone setting's fields on the Effect sheet (who, the heal,
// the carried Effect by drop), the Grant's "half on a Tier 3" box, the Version's "Area rounds" in the Versions editor.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
const fxs = src("module/fxsheet.mjs"), fxr = src("module/fxrules.mjs");
console.log("the Zone block:", fxs.includes("function zoneHtml(") && fxs.includes("insideHtml(") && fxs.includes("Drop the Effect they have while inside"));
console.log("the canonical rules cover zone and grant:", fxr.includes("export function normZone(") && fxr.includes('x.grantOn || x.halfOn || (x.halfT3 ? "t3" : "")'));
console.log("the Grant's Tier 3 box:", fxs.includes("riders.${i}.tiers") && fxs.includes("riders.${i}.crit"));
console.log("the Version's Area rounds:", src("module/actionsheet.mjs").includes("areaRounds"));
console.log("the rule is offered:", fxr.includes('aura:   { title: "Aura"'));
