// Run with: node tools/tests/run.mjs (or node tools/tests/t493.mjs)
// v0.0.737 (the engine, Stage 1: the kind registry): each type in one place, held to the code.
// v0.0.750 (the Effect redesign, stage 5): the registry is fxrules.mjs TYPES (final-spec 2.2, 2.5): each type's head, its parts (each with its
// point and the modules that read it) and its keys. Checked: every part and key is read by the modules it names; (v0.0.752) every key is on one line
// of the listing, each control writes its line's paths, each family is offered on exactly the parts that read it; the atMoment Does list offers only the pairs a reader runs (MOMENT_PAIRS).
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
check("every part has its point", types.every(k => Object.values(R.TYPES[k].parts).every(v => typeof v.point === "string" || typeof v.point === "function")));   // v0.0.772 (P2, X1): a part may compute its point (ignoresDrawbacks)

// the editor (v0.0.752, stage 6: the listing): every head, part and key of a type is owned by exactly one of its lines (fxlines.mjs TYPE_LINES),
// a line owns nothing else, and every control a line opens (fxsheet.mjs FIELDS) writes a path of that line.
const X = await import(ROOTURL + "module/fxlines.mjs");
const F = await import(ROOTURL + "module/facts.mjs");
const pathsIn = s => {
  const out = new Set();
  const add = p => { p = p.split(".${")[0].split("${")[0]; if (p && !p.startsWith("$")) out.add(p); };
  for (const m of s.matchAll(/\b(?:seg|tog|has|sel|text|ta|step|amount|chipRow|colorRow|tiersRow|dmgRow|insideHtml|mapBody)\(\s*(["'`])([^"'`]*?)\1/g)) add(m[2]);
  for (const m of s.matchAll(/\bdropped\(\s*m,\s*(["'`])([^"'`]*?)\1/g)) add(m[2]);
  for (const m of s.matchAll(/data-f(?:r-in)?="([^"$][^"]*)"/g)) add(m[1]);
  return [...out];
};
const unowned = [], twice = [], stray = [], wild = [], noLine = [];
for (const k of types) {
  const t = R.TYPES[k], own = new Set([...t.heads, ...Object.keys(t.parts), ...Object.keys(t.keys)]), lines = X.TYPE_LINES[k] ?? [];
  for (const key of own) { const n = lines.filter(l => l.paths.includes(key)).length; if (!n) unowned.push(`${k}.${key}`); if (n > 1) twice.push(`${k}.${key}`); }
  for (const l of lines) for (const p of l.paths) if (!own.has(p)) stray.push(`${k}.${l.key}: ${p}`);
  for (const [key, fn] of Object.entries(V.FIELDS[k] ?? {})) {
    const l = X.lineOf(k, key);
    if (!l) { noLine.push(`${k}.${key}`); continue; }
    for (const p of pathsIn(fn.toString())) if (!l.paths.includes(p.split(".")[0])) wild.push(`${k}.${key}: ${p}`);
  }
}
check("every head, part and key is on a line", !unowned.length, unowned);
check("no key is on two lines", !twice.length, twice);
check("a line owns only its type's keys", !stray.length, stray);
check("every control is a line's", !noLine.length, noLine);
check("every control writes a path of its line", !wild.length, wild);

// v0.0.774 (stage 7d): the Reaction's listing (fxlines.mjs TRIGGER_LINES, fxreaction.mjs TRIGGER_FIELDS): every key a Reaction stores is on exactly
// one line, a line owns nothing else, and every control writes a path of its line; "+ Only when…" offers, at each moment, only what its point reads.
const RX = await import(ROOTURL + "module/fxreaction.mjs");
const RX_KEYS = ["reactionKind", "trigger.moment", "reactsTo", "heldDamage", "heldLess", "takesTarget", "heldAction.t1", "heldAction.t2", "heldAction.t3", "heldEffects", "trigger.also", "triggerText"];   // v0.0.868: trigger.also (E14); v0.1.42: heldAction (disruptsMove, v0.0.899)
const rxUnowned = RX_KEYS.filter(k => X.TRIGGER_LINES.filter(l => l.paths.includes(k)).length !== 1), rxStray = X.TRIGGER_LINES.flatMap(l => l.paths.filter(p => !RX_KEYS.includes(p)).map(p => `${l.key}: ${p}`));
const rxWild = [], rxNoLine = [];
for (const [key, fn] of Object.entries(RX.TRIGGER_FIELDS)) { const l = X.triggerLineOf(key); if (!l) { rxNoLine.push(key); continue; } for (const p of pathsIn(fn.toString())) if (!l.paths.includes(p)) rxWild.push(`${key}: ${p}`); }
check("a Reaction: every key on one line, none on two", !rxUnowned.length && !rxStray.length, [...rxUnowned, ...rxStray]);
check("a Reaction: every control is a line's and writes its paths", !rxNoLine.length && !rxWild.length && X.TRIGGER_LINES.every(l => RX.TRIGGER_FIELDS[l.key]), [...rxNoLine, ...rxWild]);
// v0.1.3 (H10): and the check accepts one of its terms there: a fact this reader can never meet isn't offered
const valuesOf = fam => (fam.type === "number" ? [2] : fam.values === null ? [""] : fam.type === "relation" ? fam.only ?? [] : [...X.valuesFor(fam.key).map(v => v[0]), "x", "advance", "evade"]);
// (a term it has already isn't offered again; a grant with no moment yet takes terms for the moment to come)
const asked = (fam, issues, was, has = []) => valuesOf(fam).map(v => X.termFor(fam.key, v)).filter(t => !has.includes(t)).some(t => !issues(t).some(i => !was.includes(i) && !/^warning|the grant is made once/.test(i)));
const rxWrong = [];
for (const [mk, mm] of Object.entries(R.MOMENT_LIST)) {
  const offered = new Set(X.triggerFamilies({ reaction: true, reactionKind: "trigger", trigger: { moment: mk } }).slots.flatMap(x => x.fams.map(f => f.key)));
  for (const fam of F.REGISTRY.values()) {
    const ok = role => [fam.subject, ...(role ? [role] : [])].every(sub => (F.POINTS[mm.point] ?? []).includes(sub) && !["origin", "cause", "aim"].includes(sub)) && (!fam.points || fam.points.includes(mm.point));
    const reads = !(Array.isArray(fam.points) && !fam.points.length) && (fam.type === "relation" ? (fam.only ?? []).some(ok) : ok(""));
    if ((reads && asked(fam, t => R.triggerIssues({ moment: mk, when: [t] }, { kind: mm.interrupt ? "interrupt" : "trigger" }), R.triggerIssues({ moment: mk }, { kind: mm.interrupt ? "interrupt" : "trigger" }))) !== offered.has(fam.key)) rxWrong.push(`${mk} ${fam.key}: ${offered.has(fam.key) ? "offered" : "not offered"}`);
  }
}
check("a Reaction: each moment offers only what it reads", !rxWrong.length, rxWrong.slice(0, 8));
check("a Reaction with no moment offers no term", !X.triggerFamilies({}).slots.length);

// "+ Add › Only when…": for every pair of a part and a family, the family is offered exactly when every point the rule is read at can know it
// (final-spec 2.5 and 2.10; decision 25). The rule: the type's default with that one part added.
const pairs = { offered: 0, refused: 0 }, wrongPair = [];
for (const k of types) for (const l of X.TYPE_LINES[k]) {
  const r = R.normRule({ ...R.defaultRule(k), ...l.seed(R.defaultRule(k), {}) }), pts = X.pointsOf(r);
  const offered = new Set(X.familiesFor(r).slots.flatMap(s => s.fams.map(f => f.key)));
  for (const fam of F.REGISTRY.values()) {
    if (Array.isArray(fam.points) && !fam.points.length) { if (offered.has(fam.key)) wrongPair.push(`${k}.${l.key} offers ${fam.key} (no reader yet)`); continue; }
    const subs = fam.type === "relation" ? null : [fam.subject];
    const known = subs ? pts.every(p => subs.every(s => (F.POINTS[p] ?? []).includes(s)) && (!fam.points || fam.points.includes(p)))
      : (fam.only ?? []).some(role => pts.every(p => [fam.subject, role].every(s => (F.POINTS[p] ?? []).includes(s)) && (!fam.points || fam.points.includes(p))));
    const reads = known && asked(fam, t => R.ruleIssues({ ...r, when: [...(r.when ?? []), t] }, { host: "effect" }), R.ruleIssues(r, { host: "effect" }), r.when);
    if (reads !== offered.has(fam.key)) wrongPair.push(`${k}.${l.key} ${fam.key}: ${offered.has(fam.key) ? "offered" : "not offered"}`);
    pairs[reads ? "offered" : "refused"]++;
  }
}
console.log("pairs of a part and a family:", pairs.offered, "offered,", pairs.refused, "not");
check("each family is offered only where it is read", !wrongPair.length, wrongPair.slice(0, 8));
const fams = [...F.REGISTRY.values()];
check("every family has its slot, its words and its picker", fams.every(f => f.slot && f.menu && f.picker), fams.filter(f => !(f.slot && f.menu && f.picker)).map(f => f.key));

// atMoment: a pair for every moment, and the Does list offers only them (a pair kept from older data shows, marked)
const P = R.MOMENT_PAIRS, moments = R.MOMENTS;
check("every moment has its pairs", moments.every(t => P[t]?.length) && Object.keys(P).length === moments.length);
const doList = r => [...V.fxTabHtml({ host: "effect", name: "T", rules: [r], sel: r.id, line: "p:does" }).matchAll(/data-f="does" data-v="([^"]+)"/g)].map(m => m[1]);
console.log("the Does list per moment:", moments.map(t => `${t}: ${doList(R.defaultRule("atMoment", { moment: t, does: P[t][0] })).join("/")}`).join(" | "));
check("the Does list offers only handled pairs", moments.every(t => { const l = doList(R.defaultRule("atMoment", { moment: t, does: P[t][0] })); return l.length === P[t].length && l.every(d => P[t].includes(d)); }));
const odd = V.fxTabHtml({ host: "effect", name: "T", rules: [R.defaultRule("atMoment", { id: "x", moment: "turnStart", does: "damage" })], sel: "x", line: "p:does" });
check("an unhandled pair shows, marked", odd.includes('data-v="damage"') && odd.includes("(does nothing here)"));

// the AP pane's amount is positive (the how says which way)
const apHtml = how => V.fxTabHtml({ host: "effect", name: "T", rules: [R.defaultRule("actionPoints", { id: "a", how })], sel: "a", line: "p:amount" });
const range = h => (h.match(/data-f="amount" data-d="-1" data-min="(-?\d+)" data-max="(-?\d+)"/) ?? []).slice(1).join("..");
console.log("AP amount ranges: regainsLess", range(apHtml("regainsLess")), "| moreAtTurnStart", range(apHtml("moreAtTurnStart")), "| losesNow", range(apHtml("losesNow")));

// the dispatchers
const r0 = R.defaultRule("stats", { stat: "defense", amount: 2, countsAs: "bonus", defense: "every" });
console.log("dispatch:", R.plainText(R.sentence(r0)), "|", R.ruleLabel(r0), "|", R.isEmptyRule(R.defaultRule("grants")), "|", JSON.stringify(R.TYPES.stats.polarity(R.normRule(r0))));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
