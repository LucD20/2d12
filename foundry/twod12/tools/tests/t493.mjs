// Run with: node tools/tests/run.mjs (or node tools/tests/t493.mjs)
// v0.0.737 (the engine, Stage 1: the kind registry): each type in one place, held to the code.
// v0.0.750 (the Effect redesign, stage 5): the registry is fxrules.mjs TYPES (final-spec 2.2, 2.5): each type's head, its parts (each with its
// point and the modules that read it) and its keys. Checked: every part and key is read by the modules it names; every field path an editor pane
// writes is a head, part or key of its type; the atMoment Does list offers only the pairs a reader runs (MOMENT_PAIRS).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = new URL("../../", import.meta.url).pathname;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const src = f => fs.readFileSync(`${ROOT}module/${f}`, "utf8");
const bad = [];
const check = (label, ok, why = []) => { console.log(`${label}:`, ok, why.length ? `(${why.join("; ")})` : ""); if (!ok) bad.push(label); };
const types = Object.keys(R.RULE_TYPES);
check("TYPES has the 10 types", types.length === 10 && types.every(k => R.TYPES[k]) && Object.keys(R.TYPES).length === 10);
check("each type has its parts", types.every(k => ["heads", "parts", "keys", "sentence", "label", "isEmpty", "polarity"].every(p => p in R.TYPES[k])));

// each part and key is read by every module it names
const readersOf = v => (typeof v === "string" ? v.split(" ").filter(Boolean).map(f => `${f}.mjs`) : v?.readers ?? []);
const unread = [], empty = [];
for (const k of types) for (const [name, v] of [...Object.entries(R.TYPES[k].parts), ...Object.entries(R.TYPES[k].keys)]) {
  const rs = readersOf(v);
  if (!rs.length) empty.push(`${k}.${name}`);
  const re = new RegExp((typeof v === "object" && v.match) || `\\b${name}\\b`);
  for (const f of rs) if (!fs.existsSync(`${ROOT}module/${f}`) || !re.test(src(f))) unread.push(`${k}.${name} in ${f}`);
}
check("every part and key names its readers", !empty.length, empty);
check("each reader reads it", !unread.length, unread);
check("every part has its point", types.every(k => Object.values(R.TYPES[k].parts).every(v => typeof v.point === "string")));

// the editor: every field path a pane writes starts with a head, part or key of its type (or the rule's `when`, read-only)
const pathsIn = s => {
  const out = new Set();
  const add = p => { p = p.split(".${")[0].split("${")[0]; if (p && !p.startsWith("$")) out.add(p); };
  for (const m of s.matchAll(/\b(?:seg|tog|has|sel|text|step|amount|chipRow|colorRow|tiersRow|part)\(\s*(["'`])([^"'`]*?)\1/g)) add(m[2]);
  for (const m of s.matchAll(/\bdropped\(\s*m,\s*(["'`])([^"'`]*?)\1/g)) add(m[2]);
  for (const m of s.matchAll(/data-f(?:r-in)?="([^"$][^"]*)"/g)) add(m[1]);
  return [...out];
};
const wild = [];
for (const k of types) {
  const t = R.TYPES[k], own = new Set([...t.heads, ...Object.keys(t.parts), ...Object.keys(t.keys), "when"]);
  for (const p of pathsIn(V.PANES[k].toString())) if (!own.has(p.split(".")[0])) wild.push(`${k}: ${p}`);
}
check("every field a pane writes is a head, part or key of its type", !wild.length, wild);

// atMoment: a pair for every moment, and the Does list offers only them (a pair kept from older data shows, marked)
const P = R.MOMENT_PAIRS, moments = R.MOMENTS;
check("every moment has its pairs", moments.every(t => P[t]?.length) && Object.keys(P).length === moments.length);
const doList = r => [...V.fxTabHtml({ host: "effect", name: "T", rules: [r], sel: r.id }).matchAll(/data-f="does" data-v="([^"]+)"/g)].map(m => m[1]);
console.log("the Does list per moment:", moments.map(t => `${t}: ${doList(R.defaultRule("atMoment", { moment: t, does: P[t][0] })).join("/")}`).join(" | "));
check("the Does list offers only handled pairs", moments.every(t => { const l = doList(R.defaultRule("atMoment", { moment: t, does: P[t][0] })); return l.length === P[t].length && l.every(d => P[t].includes(d)); }));
const odd = V.fxTabHtml({ host: "effect", name: "T", rules: [R.defaultRule("atMoment", { id: "x", moment: "turnStart", does: "damage" })], sel: "x" });
check("an unhandled pair shows, marked", odd.includes('data-v="damage"') && odd.includes("(does nothing here)"));

// the AP pane's amount is positive (the how says which way)
const apHtml = how => V.fxTabHtml({ host: "effect", name: "T", rules: [R.defaultRule("actionPoints", { id: "a", how })], sel: "a" });
const range = h => (h.match(/data-f="amount" data-d="-1" data-min="(-?\d+)" data-max="(-?\d+)"/) ?? []).slice(1).join("..");
console.log("AP amount ranges: regainsLess", range(apHtml("regainsLess")), "| moreAtTurnStart", range(apHtml("moreAtTurnStart")), "| losesNow", range(apHtml("losesNow")));

// the dispatchers
const r0 = R.defaultRule("stats", { stat: "defense", amount: 2, countsAs: "bonus", defense: "every" });
console.log("dispatch:", R.plainText(R.sentence(r0)), "|", R.ruleLabel(r0), "|", R.isEmptyRule(R.defaultRule("grants")), "|", JSON.stringify(R.TYPES.stats.polarity(R.normRule(r0))));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
