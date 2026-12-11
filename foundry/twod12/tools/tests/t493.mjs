// Run with: node tools/tests/run.mjs (or node tools/tests/t493.mjs)
// v0.0.737 (the engine, Stage 1: the kind registry): fxrules.mjs KINDS holds each of the 10 kinds in one place (defaults, normalize, sentence, label,
// isEmpty, polarity, options). The options list is held to the code: every field a kind keeps is declared; each live option is read by the modules it
// names; every field an editor pane writes is a declared, live option, and each option the pane shows is in it; the moment Do list offers only the
// pairs a reader runs (KINDS.moment.pairs). Prints the dead options (kept in data, hidden from the editor).
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = new URL("../../", import.meta.url).pathname;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const src = f => fs.readFileSync(`${ROOT}module/${f}`, "utf8");
const bad = [];
const check = (label, ok, why = []) => { console.log(`${label}:`, ok, why.length ? `(${why.join("; ")})` : ""); if (!ok) bad.push(label); };
const kinds = Object.keys(R.RULE_KINDS);
check("KINDS has the 10 kinds and the gate", kinds.every(k => R.KINDS[k]) && !!R.KINDS._gate && Object.keys(R.KINDS).length === 11);
check("each kind has its seven parts", kinds.every(k => ["defaults", "normalize", "sentence", "label", "isEmpty", "polarity", "options"].every(p => p in R.KINDS[k])));

// the fields a kind keeps: its defaults, plus the ones its normalizer keeps only when they are set
const COND = { value: ["own", "attrs"], moment: ["once"], modact: ["againOf"], limit: ["ignoreDifficultTerrain", "noMoveReactions", "noActionReactions"], sense: ["grant"] };
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => { const q = p ? `${p}.${k}` : k; return v && typeof v === "object" && !Array.isArray(v) ? [q, ...flat(v, q)] : [q]; });
const declared = (opts, path) => { const segs = path.split("."); for (let i = segs.length; i > 0; i--) { const p = segs.slice(0, i).join("."); if (opts[p]) return [p, opts[p]]; } return null; };
const leafOf = p => p.split(".").pop();
const undeclared = [], stale = [];
for (const k of [...kinds, "_gate"]) {
  const opts = R.KINDS[k].options;
  const fields = k === "_gate" ? Object.keys(R.normGate({})) : [...flat(R.KINDS[k].defaults()), ...(COND[k] ?? [])];
  // a field is covered by its own entry or one above it; an object's own path needs no entry when its fields have one each
  for (const f of fields) if (!declared(opts, f) && !fields.some(g => g.startsWith(`${f}.`))) undeclared.push(`${k}.${f}`);
  for (const p of Object.keys(opts)) if (!fields.includes(p)) stale.push(`${k}.${p}`);
}
check("every field a kind keeps has an options entry", !undeclared.length, undeclared);
check("every options entry is a field the kind keeps", !stale.length, stale);

// each live option is read by every module it names (its last name, or its `match`)
const unread = [], empty = [];
for (const k of [...kinds, "_gate"]) for (const [p, o] of Object.entries(R.KINDS[k].options)) {
  if (o.dead) continue;
  if (!o.readers.length) empty.push(`${k}.${p}`);
  const re = new RegExp(o.match ?? `\\b${leafOf(p)}\\b`);
  for (const f of o.readers) if (!fs.existsSync(`${ROOT}module/${f}`) || !re.test(src(f))) unread.push(`${k}.${p} in ${f}`);
}
check("every live option names its readers", !empty.length, empty);
check("each reader reads it", !unread.length, unread);

// the editor: every field path a pane writes is a declared, live option; each option marked `pane` is in the pane
const paneSrc = k => V.PANES[k].toString();
const pathsIn = s => {
  const out = new Set();
  // a path cut at a template part (`ign.${k}`) stands for the fields under it: "ign.*"
  const add = p => { const cut = p.includes(".${"); p = p.split(".${")[0]; if (p && !p.startsWith("$")) out.add(cut ? `${p}.*` : p); };
  for (const m of s.matchAll(/\b(?:seg|tog|sel|text|step|amount|chipRow|colorRow|insideHtml)\(\s*(["'`])([^"'`]*?)\1/g)) add(m[2]);
  for (const m of s.matchAll(/\bpart\(\s*(["'`])([^"'`]*?)\1/g)) add(`${m[2]}.on`);
  for (const m of s.matchAll(/\b(?:originChip|filterBox|dropped)\(\s*m,\s*(["'`])([^"'`]*?)\1/g)) add(m[2]);
  for (const m of s.matchAll(/data-f(?:r-in)?="([^"$][^"]*)"/g)) add(m[1]);
  return [...out];
};
const fxsheet = src("fxsheet.mjs"), wild = [], missing = [];
for (const k of kinds) {
  const opts = R.KINDS[k].options, s = paneSrc(k);
  for (const p of pathsIn(s)) {
    if (p.endsWith(".*")) { const base = p.slice(0, -1), d = declared(opts, base.slice(0, -1)); if (!d && !Object.keys(opts).some(q => q.startsWith(base))) wild.push(`${k}: ${p}`); continue; }
    const d = declared(opts, p); if (!d || d[1].dead) wild.push(`${k}: ${p}${d ? " (dead)" : ""}`);
  }
  for (const [p, o] of Object.entries(opts)) if (o.pane && !s.includes(leafOf(p)) && !fxsheet.includes(`${leafOf(p)}\``) && !fxsheet.includes(`.${leafOf(p)}`)) missing.push(`${k}.${p}`);
  for (const [p, o] of Object.entries(opts)) if (o.dead && o.pane) missing.push(`${k}.${p} (dead, shown)`);
}
check("every field a pane writes is a declared, live option", !wild.length, wild);
check("each option the pane shows is in it", !missing.length, missing);

// the moment kind: a pair for every trigger, and the Do list offers only them (a pair kept from older data shows, marked)
const P = R.KINDS.moment.pairs, trigs = ["turnStart", "turnEnd", "encStart", "onDamage", "markDown", "allyState", "damagedDown", "afterAction", "enemyStrikeMiss"];
check("every trigger has its pairs", trigs.every(t => P[t]?.length) && Object.keys(P).length === trigs.length);
const doList = r => [...V.fxTabHtml({ host: "effect", name: "T", rules: [r], sel: r.id }).matchAll(/data-f="do" data-v="([^"]+)"/g)].map(m => m[1]);
const offered = trigs.map(t => { const r = R.defaultRule("moment", { trigger: t, do: P[t][0] }); return `${t}: ${doList(r).join("/")}`; });
console.log("the Do list per trigger:", offered.join(" | "));
check("the Do list offers only handled pairs", trigs.every(t => { const l = doList(R.defaultRule("moment", { trigger: t, do: P[t][0] })); return l.length === P[t].length && l.every(d => P[t].includes(d)); }));
const odd = V.fxTabHtml({ host: "effect", name: "T", rules: [R.defaultRule("moment", { id: "x", trigger: "turnStart", do: "heal" })], sel: "x" });
check("an old unhandled pair shows, marked", odd.includes('data-v="heal"') && odd.includes("(does nothing here)"));

// the AP pane's amounts: regain only down, turn start only up; the hidden options are not drawn
const apHtml = mode => V.fxTabHtml({ host: "effect", name: "T", rules: [R.defaultRule("ap", { id: "a", mode })], sel: "a" });
const range = h => (h.match(/data-f="amount" data-d="-1" data-min="(-?\d+)" data-max="(-?\d+)"/) ?? []).slice(1).join("..");
console.log("AP amount ranges: regain", range(apHtml("regain")), "| turnStart", range(apHtml("turnStart")), "| loseNow", range(apHtml("loseNow")));
check("Max AP and Spend per are not drawn", !apHtml("turnStart").includes('data-f="maxDelta"') && !V.fxTabHtml({ host: "feature", name: "T", rules: [R.defaultRule("modact", { id: "b", mode: "basicLine", spendAp: 1 })], sel: "b" }).includes('data-f="spendPer"'));

// the dispatchers keep their exports and output (the shipped rules: t224, t355 and the others are unchanged)
const r0 = R.defaultRule("value", { stat: "defense", val: "2" });
console.log("dispatch:", R.plainText(R.sentence(r0)), "|", R.ruleLabel(r0), "|", R.isEmptyRule(R.defaultRule("grant")), "|", JSON.stringify(R.KINDS.value.polarity(R.normRule(r0))));

const dead = [...kinds, "_gate"].flatMap(k => Object.entries(R.KINDS[k].options).filter(([, o]) => o.dead).map(([p, o]) => `${k}.${p}: ${o.dead}`));
console.log(`dead options (${dead.length}):\n  ${dead.join("\n  ")}`);
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
