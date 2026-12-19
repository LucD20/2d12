// Run with: node tools/tests/run.mjs (or node tools/tests/t489.mjs)
// v0.0.734 (the Effects audit, step 1): an Action never holds always-on rules for what its use does (Light Step's ignoreDifficultTerrain was always
// on, Rooted Line gave its bearer +2 Steadiness forever). An Action's rule may only be about the Action itself: an `act` rule on its own roll
// (filter `__name:<its slug>`; v0.0.750: a `rolls` rule whose `when` holds `action:name:<its slug>`), or a `grant` of itself at a moment (`when` not "lasts"; v0.0.750: a `moment`: Judge's start-of-encounter question). What using it does is
// an Effect its Version applies (fx).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const slug = n => String(n).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const aboutItself = (a, r) => (r.ruleType === "rolls" && (r.when ?? []).includes(`action:name:${slug(a.name)}`))   // v0.0.750: the stage-5 names
  || (r.ruleType === "grants" && r.action?.name === a.name && !!r.moment)
  || (r.ruleType === "limits" && r.blocksActions && (r.when ?? []).includes(`action:name:${slug(a.name)}`));   // v0.0.885: a block of its own use (Heat Haze without the Fire Gate)
const files = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".json")) files.push(p); } };
walk(ROOT + "packs/_source");
const actions = [];
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const it of [d, ...(d.items ?? [])]) if (it?.type === "action") actions.push(it);
}
const ruled = actions.filter(a => (a.system?.rules ?? []).length);
const bad = ruled.filter(a => !a.system.rules.every(r => aboutItself(a, r)));
console.log("Actions read:", actions.length > 50, "| Actions that carry rules:", [...new Set(ruled.map(a => a.name))].sort().join(", "));
console.log("every Action rule is about the Action itself:", bad.length === 0, bad.length ? `(not: ${[...new Set(bad.map(a => a.name))].join(", ")})` : "");
const folk = ["Light Step", "Never the Same Way Twice", "Rooted Line", "Unbound Mind"];
console.log("the four Folk Actions apply their Effect:", folk.map(n => { const a = actions.find(x => x.name === n && x.system?.versions?.length); return `${n} ${(a?.system.versions[0].fx?.all ?? []).length === 1}`; }).join(" | "));
