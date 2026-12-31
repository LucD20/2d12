// Run with: node tools/tests/run.mjs t769 (build the packs first). LIST=1 node tools/tests/t769.mjs prints every option.
// 2026-12-30 (Lucas: "so this doesnt get in way in the future"): no option of the Effects system comes in unseen. Every option is collected from the
// code (rule types and their keys, facts, moments, endings, rows, the schema of an Action and an Effect) and from the shipped cards (the values their
// rules use, the options of their chips). One that isn't in options-known.json (frozen, up to v0.1.31) needs its row in foundry/effects-options.md: what
// is nearest to it, why that isn't enough, who uses it, the review's verdict. Never add to options-known.json to make this pass.
import fs from "node:fs";
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
const H = await homebrew(), { K, R } = H, X = await K.mod("facts"), C = await K.mod("itemcode"), D = await K.mod("data");
const all = new Set(), add = (kind, list) => { for (const k of list) all.add(`${kind} ${k}`); };

/* ---- the code's lists */
for (const [t, d] of Object.entries(R.TYPES)) { add("rule", [t]); add("rule", [...(d.heads ?? []), ...Object.keys(d.parts ?? {}), ...Object.keys(d.keys ?? {})].map(k => `${t}.${k}`)); }
add("behavior", Object.keys(R.CORE_BEHAVIORS)); add("moment", Object.keys(R.MOMENT_LIST)); add("ending", R.ENDS_LIST.map(([k]) => k)); add("row", Object.keys(R.ROW_KINDS));
for (const [m, l] of Object.entries(R.MOMENT_PAIRS)) add("moment", l.map(d => `${m}:${d}`));
add("again", Object.keys(R.STACKING_MODES)); add("held", [...Object.keys(R.HELD_DAMAGE), ...Object.keys(R.HELD_EFFECTS), ...Object.keys(R.HELD_ACTION)]); add("reactsTo", Object.keys(R.REACTS_TO)); add("useOption", R.USE_OPTIONS);
add("value", R.WHOSE_ROLLS.filter(v => !["theirs", "againstThem"].includes(v)).map(v => `rolls.whoseRolls=${v}`));   // v0.1.37: those two are older than the frozen list, which never took them
for (const f of X.REGISTRY.values()) { add("fact", [f.key]); if (f.values === "closed") add("fact", f.closed.map(v => `${f.key}:${v}`)); }
const F = foundry.data.fields, paths = (o, pre = "") => Object.entries(o).flatMap(([k, n]) => { const p = pre + k; return n.t === "o" && k !== "stateLines" && !/^damage\.t/.test(p) ? paths(n.k, `${p}.`) : n.t === "l" && n.of.t === "o" && k === "versions" ? paths(n.of.k, `${p}[].`) : [p]; });
for (const [t, m] of [["action", "ActionData"], ["effect", "EffectData"]]) add(t, paths(C.nodeOf(new F.SchemaField(D[m].defineSchema()), F).k));

/* ---- what the shipped cards write: the values of a rule's own choices, a stretch's keys, the chips' options */
const CHOICES = ["stat", "what", "how", "does", "countsAs", "behavior", "until"];
const walk = (o, f) => { if (Array.isArray(o)) for (const x of o) walk(x, f); else if (o && typeof o === "object") { f(o); for (const x of Object.values(o)) walk(x, f); } };
const text = s => { for (const [, kind, inner] of s.matchAll(/@([A-Z][A-Za-z]+)\[([^\]]*)\]/g)) { if (kind === "Book") continue; add("chip", [`@${kind}`]); add("chip", inner.split("|").slice(1).map(x => x.match(/^\s*([A-Za-z][A-Za-z0-9]*)\s*:/)?.[1]).filter(Boolean).map(k => `@${kind}|${k}:`)); } };
let docs = 0;
(function dir(u) {
  for (const f of fs.readdirSync(u, { withFileTypes: true })) {
    if (f.isDirectory()) { dir(new URL(`${f.name}/`, u)); continue; }
    if (!f.name.endsWith(".json")) continue;
    const d = JSON.parse(fs.readFileSync(new URL(f.name, u), "utf8")); docs++;
    for (const it of [d, ...(d.items ?? [])]) {
      walk([it.system?.rules, it.system?.ends, it.system?.zone].filter(Boolean), o => { for (const k of CHOICES) if (typeof o[k] === "string") add("value", [`${o.ruleType ? `${o.ruleType}.` : ""}${k}=${o[k]}`]); });
      for (const v of it.system?.versions ?? []) for (const x of Object.values(v?.fx ?? {}).flat()) add("fx", Object.keys(x ?? {}).filter(k => !["uuid", "mode"].includes(k)));   // v0.1.63: what an Effect a Version gives carries
      for (const s of it.system?.overcast?.stretches ?? []) add("stretch", Object.keys(s));
      walk(it.system ?? {}, o => { for (const v of Object.values(o)) if (typeof v === "string" && v.includes("@")) text(v); });
    }
  }
})(new URL("../../packs/_source/", import.meta.url));
if (process.env.LIST) { console.log([...all].sort().join("\n")); process.exit(); }

/* ---- the frozen list and the register */
const known = new Set(JSON.parse(fs.readFileSync(new URL("./options-known.json", import.meta.url), "utf8"))), rows = new Map();
for (const l of fs.readFileSync(new URL("../../../effects-options.md", import.meta.url), "utf8").split("\n")) {
  const c = l.startsWith("| `") ? l.split(/(?<!\\)\|/).slice(1, -1).map(x => x.trim().replace(/\\\|/g, "|")) : null;
  if (c) for (const [, k] of c[0].matchAll(/`([^`]+)`/g)) rows.set(k, c);
}
const fresh = [...all].filter(k => !known.has(k)).sort();
check("the collection works (documents, options)", docs > 300 && all.size > 400, [docs, all.size]);
check("each option newer than v0.1.31 has its row in foundry/effects-options.md", fresh.every(k => rows.has(k)), fresh.filter(k => !rows.has(k)));
check("each row says when, what is nearest, why that isn't enough, who uses it, and the review", [...rows.values()].every(c => c.length === 6 && c.slice(1).every(x => x.length > 2) && c[3].length > 20), [...rows].filter(([, c]) => c.length !== 6 || c.slice(1).some(x => x.length <= 2) || c[3].length <= 20).map(([k]) => k));
const near = [...rows].flatMap(([k, c]) => { const l = [...c[2].matchAll(/`([^`]+)`/g)].map(m => m[1]); return l.length && l.every(x => all.has(x) && x !== k) ? [] : [`${k}: ${l.filter(x => !all.has(x)).join(", ") || "names none"}`]; });
check("what a row calls nearest exists", !near.length, near);
check("no row for an option that is gone", [...rows.keys()].every(k => all.has(k)), [...rows.keys()].filter(k => !all.has(k)));
done();
