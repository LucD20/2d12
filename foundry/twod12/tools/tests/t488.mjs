// Run with: node tools/tests/run.mjs (or node tools/tests/t488.mjs)
// v0.0.733 (Lucas: "2, change the offer to read like Stone Blood"): a Reaction's offer reads its own card Trigger, not the moment's sentence;
// a Reaction with no Trigger line keeps the sentence.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const V = await import(ROOTURL + "module/hudview.mjs");
const lead = "<b>Durgan</b> takes <b>5</b> damage from <b>Orc Warrior</b>";
console.log("Stone Blood:", V.rxLead("A [Melee, Strike] Action damages you.", lead));
console.log("no Trigger:", V.rxLead("", lead));
console.log("a rule key is not a Trigger:", V.rxLead("actionUse", lead));
const g = V.rxGroups([{ msg: "m", lead: V.rxLead("A [Melee, Strike] Action damages you.", lead), srcName: "Orc Warrior", src: "x", name: "Stone Blood", itemUuid: "u", cost: "0R", row: 0 }]);
console.log("the HUD's offer has no sentence (v0.0.998):", !/damage/.test(V.rxGroupHtml(g[0])));
const src = f => fs.readFileSync(ROOT + "module/" + f, "utf8");
console.log("the row carries the Trigger:", src("moment.mjs").includes('trigger: String(r.item.system.triggerText ?? "")'), "| the HUD reads it:", src("hud.mjs").includes("lead: rxLead(r.trigger, stx.lead)"));
