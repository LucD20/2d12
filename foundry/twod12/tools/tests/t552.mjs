// Run with: node tools/tests/run.mjs (or node tools/tests/t552.mjs)
// v0.0.799 (Lucas, 2026-12-16: "Check all the system settings, reorganize them [...] write their descriptions more clearly"): the settings window's
// groups by who they touch. Each group says its audience (world: the GM's, for the table; client: the player's own) and has a line of its own; the
// world groups come first (v0.0.800: a group's line only where it says more than its title); every setting in a group has that group's scope (read from its registration in module/); every shown setting has a hint.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const SU = await import(ROOTURL + "module/settingsui.mjs");
const G = SU.SETTINGS_GROUPS;
console.log("groups:", G.map(g => `${g.id} (${g.who})`).join(", "));
console.log("every group has an audience:", G.every(g => SU.SETTINGS_AUDIENCES[g.who]), "| a line only where it adds to the title (v0.0.800, the AI-text audit):", G.filter(g => g.desc).map(g => g.id).join(", "));
const firstClient = G.findIndex(g => g.who === "client");
console.log("the world groups first:", G.slice(firstClient).every(g => g.who === "client"));
// each shown setting's scope, name and hint, read from the source
const reg = new Map();
for (const f of fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs"))) {
  const src = fs.readFileSync(ROOT + "module/" + f, "utf8");
  for (const m of src.matchAll(/register(Menu)?\((?:F|"twod12"), [`"]([A-Za-z_${}.]+)[`"], \{([\s\S]{0,900}?)\}\s*\);/g)) {
    const body = m[3], key = m[2].includes("${") ? "group_" : m[2];
    if (!m[1] && !/config: true/.test(body) && !body.includes("...opts")) continue;
    const scope = m[1] ? (/restricted: true/.test(body) ? "world" : "client") : (/scope: "world"/.test(body) || body.includes("...opts") ? "world" : "client");
    reg.set(key, { scope, hint: /hint: [`"]/.test(body), file: f });
  }
}
const keyOf = k => (k.startsWith("group_") ? "group_" : k);
const wrong = [], noHint = [], missing = [];
for (const g of G) for (const k of g.keys) {
  const r = reg.get(keyOf(k));
  if (!r) { missing.push(k); continue; }
  if (r.scope !== g.who) wrong.push(`${k} (${r.scope}) in ${g.id}`);
  if (!r.hint) noHint.push(k);
}
console.log("found in module/:", missing.length ? missing : "all");
console.log("a setting in a group of the other audience:", wrong.length ? wrong : "none");
console.log("a shown setting without a hint:", noHint.length ? noHint : "none");
console.log("the light thresholds and the colors (registered with a spread or a template):", reg.has("lightDimBelow"), reg.has("group_"));
console.log("Conditions as discs is marked Reload:", SU.classifySetting("conditionDiscs").reload);
