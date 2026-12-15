// Run with: node tools/tests/run.mjs (or node tools/tests/t514.mjs)
// v0.0.757 (Lucas on v0.0.756: "Sworn Blade 'try it' fails. Same with Low Blow"; "Selected boxes the text turns black while selected, like +New
// Rule when clicked becomes black"):
//   1. Try it over EVERY rule of every shipped item (the compendiums and the items on their actors), in a default situation (the creature, the
//      Action the rule names or one with the traits it asks for, an enemy beside it): no throw, no "invalid" line, the strip renders; a line on
//      what Try it never picks (the roll, its source, the damage: Gothic Harness, Unbound Mind, Unburnt) is unknown, never "fails";
//   2. Sworn Blade on Aveline and Low Blow on Tobin through the sheet's own context (tryContext): Basic Attack is picked by itself, "Applies";
//      with no Action picked a line on the Action is unknown, never "fails";
//   3. the editor's buttons: every state's colors come from one block whose specificity is above the theme's scoped rules (the cause).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG ??= {}; globalThis.Combat ??= class {};
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: c => c, DialogV2: {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
await import(ROOTURL + "module/config.mjs");
const T = await import(ROOTURL + "module/fxtry.mjs"), V = await import(ROOTURL + "module/fxsheet.mjs"), RQ = await import(ROOTURL + "module/rulequery.mjs");
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, ok, why ? `(${why})` : ""); if (!ok) bad.push(label); };

console.log("--- 1. Try it over every shipped rule");
const docs = [];
for (const dir of fs.readdirSync(ROOT + "packs/_source").sort()) for (const f of fs.readdirSync(ROOT + "packs/_source/" + dir).sort()) {
  const d = JSON.parse(fs.readFileSync(`${ROOT}packs/_source/${dir}/${f}`, "utf8"));
  docs.push({ where: dir, d });
  for (const i of d.items ?? []) docs.push({ where: `${dir}: ${d.name}`, d: i });
}
const view = (extra = {}) => Object.assign({ uuid: "Actor.x", bloodied: false, strained: false, condition: () => 0, effect: () => false, mark: () => false, tag: () => false, distance: null }, extra);
const leaves = t => (typeof t === "string" ? [t] : t && typeof t === "object" ? (t.not !== undefined ? [] : [...(t.or ?? []), ...(t.and ?? [])].flatMap(leaves)) : []);
let n = 0, items = 0;
const errs = [], verdicts = { holds: 0, fails: 0, unknown: 0 };
for (const { where, d } of docs) {
  const rules = RQ.itemRules(d.system ?? {});
  if (rules.length) items++;
  for (const r of rules) {
    n++;
    const terms = (Array.isArray(r.when) ? r.when : []).flatMap(leaves);
    const named = T.namedActions(r)[0] ?? "basic-attack", traits = new Set(terms.filter(t => t.startsWith("action:trait:")).map(t => t.slice(13)));
    const paths = new Set(terms.filter(t => t.startsWith("action:path:")).map(t => t.slice(12))), schools = new Set(terms.filter(t => t.startsWith("action:school:")).map(t => t.slice(14)));
    const me = view({ uuid: "Actor.me" }), them = view({ uuid: "Actor.them", enemy: true, ally: false, distance: 1 });
    const act = { display: "The Action", name: named, traits, paths, schools, ap: 2, frequency: "round", reaction: false, withRelease: false };
    const needs = T.tryNeeds(r);
    const subjects = { self: me, user: me, ...(needs.action ? { action: act, weapon: { properties: new Set() } } : {}), ...(needs.other ? { target: them } : {}) };
    for (const [label, sub] of [["default", subjects], ["nothing picked", { self: me, user: me }]]) {
      let res = null;
      try { res = T.tryRule(r, { subjects: sub, other: "token" }); } catch (e) { errs.push(`${d.name} [${where}] ${r.ruleType} (${label}): throws ${e.message}`); continue; }
      const inv = Object.entries(res.lines).filter(([, l]) => l.answer === "invalid" || !l.read);
      if (inv.length) errs.push(`${d.name} [${where}] ${r.ruleType} (${label}): ${inv.map(([k, l]) => `${k} ${l.answer} "${l.read}"`).join(", ")}`);
      if (label === "nothing picked" && needs.action && Object.values(res.lines).some(l => l.answer === "fails" && /^no Action/.test(l.read))) errs.push(`${d.name}: no Action picked reads as fails`);
      (Array.isArray(r.when) ? r.when : []).forEach((t, i) => { const f = typeof t === "string" ? t : t?.not ?? ""; if (typeof f === "string" && /^(roll|source|damage|cause):/.test(f) && res.lines[`w:${i}`]?.answer === "fails") errs.push(`${d.name}: "${f}" (never picked by Try it) reads as fails`); });
      if (label === "default") verdicts[res.verdict.answer]++;
      try {
        const h = V.fxTabHtml({ host: d.type, name: d.name, rules, sel: r.id, names: {}, try: { rid: r.id, who: "a", use: "b", other: "c", paid: null, hand: {} }, tryOpts: { who: [["a", "A"]], use: [["b", "B"]], other: [["c", "C"]], otherIsToken: true }, trySubjects: sub });
        if (!h.includes('class="fl-try"') || !/class="fl-verdict /.test(h)) errs.push(`${d.name} [${where}]: the strip or the verdict is missing`);
      } catch (e) { errs.push(`${d.name} [${where}] ${r.ruleType} (${label}): the sheet throws ${e.message}`); }
    }
  }
}
console.log(`  ${n} rules on ${items} items; in the default situation: ${verdicts.holds} apply, ${verdicts.fails} don't, ${verdicts.unknown} unknown`);
for (const e of errs) console.log("  ", e);
check("every shipped rule: no throw, no invalid line, the strip and its verdict drawn", errs.length === 0 && n > 100);

console.log("--- 2. Sworn Blade (Aveline) and Low Blow (Tobin), through the sheet's own context");
const mk = (d, parent) => ({ ...d, uuid: (parent ? `${parent.uuid}.Item.` : "Actor.") + d._id, documentName: parent ? "Item" : "Actor", parent, getFlag: (s, k) => d.flags?.[s]?.[k], statuses: new Set(), effects: [] });
const actors = fs.readdirSync(ROOT + "packs/_source/pcs").sort().map(f => JSON.parse(fs.readFileSync(ROOT + "packs/_source/pcs/" + f, "utf8"))).map(d => { const a = mk(d); a.items = d.items.map(i => mk(i, a)); a.getActiveTokens = () => []; return a; });
const byUuid = new Map(actors.flatMap(a => [[a.uuid, a], ...a.items.map(i => [i.uuid, i])]));
globalThis.game = { actors }; globalThis.fromUuid = async u => byUuid.get(u) ?? null; globalThis.canvas = { ready: false };
for (const [pc, feat] of [["Aveline (level 1)", "Sworn Blade"], ["Tobin (level 1)", "Low Blow"]]) {
  const a = actors.find(x => x.name.toLowerCase() === pc.toLowerCase()), it = a?.items.find(i => i.name === feat), rule = it ? RQ.itemRules(it.system)[0] : null;
  if (!rule) { check(`${feat} on ${pc}`, false, "not found"); continue; }
  const t = { rid: rule.id, who: "", use: "", other: "", paid: null, hand: {} };
  const c = await V.tryContext(it, t, rule);
  const picked = byUuid.get(t.use)?.name ?? "(none)";
  const res = T.tryRule(rule, { subjects: c.subjects });
  console.log(`  ${feat}: who ${byUuid.get(t.who)?.name}, they use ${picked}; ${res.verdict.head} ${res.verdict.words} | ${Object.values(res.lines).map(l => `${l.answer}: ${l.read}`).join(" | ")}`);
  check(`${feat}: Basic Attack picked by itself, it applies`, picked === "Basic Attack" && res.verdict.answer === "holds");
  const smite = a.items.find(i => i.type === "action" && i.name !== "Basic Attack" && (i.system?.traits ?? []).includes("strike"));
  const t2 = { ...t, use: smite.uuid }, c2 = await V.tryContext(it, t2, rule), r2 = T.tryRule(rule, { subjects: c2.subjects });
  check(`${feat}: another Strike (${smite.name}) doesn't apply, and says why`, r2.verdict.answer === "fails" && r2.lines["w:0"].read === `${smite.name} isn't Basic Attack`, r2.lines["w:0"].read);
  const none = T.tryRule(rule, { subjects: { self: c.subjects.self, user: c.subjects.self } });
  check(`${feat}: nothing picked: unknown, never "fails"`, none.verdict.answer === "unknown" && none.lines["w:0"].read === "no Action picked: pick the one they use");
}
const h = V.fxTabHtml({ host: "feature", name: "X", rules: [{ id: "r", ruleType: "stats", stat: "speed", amount: 1, when: ["action:trait:strike"] }], sel: "r", names: {}, try: { rid: "r", who: "a", err: "boom" }, tryOpts: { who: [["a", "A"]] }, trySubjects: {} });
check("a context that can't be read says so in the strip", h.includes("couldn&#39;t read the creatures: boom") || h.includes("couldn't read the creatures: boom"));

console.log("--- 3. the editor's buttons in every state");
const css = f => fs.readFileSync(ROOT + "styles/" + f, "utf8");
const ID = css("items-dialogs.css"), TH = css("theme.css");
// specificity [ids, classes, elements] of a selector (enough for these: classes, attributes, pseudo-classes, :is / :not (the most specific
// argument), :where (none), :scope (a class))
const spec = sel => {
  let s = sel, a = 0, b = 0, c = 0;
  const inner = (name, f) => { let m; const re = new RegExp(`:${name}\\(`); while ((m = re.exec(s))) { let depth = 1, i = m.index + name.length + 2; for (; i < s.length && depth; i++) { if (s[i] === "(") depth++; if (s[i] === ")") depth--; } const args = s.slice(m.index + name.length + 2, i - 1); f(args); s = s.slice(0, m.index) + " " + s.slice(i); } };
  inner("where", () => {});
  for (const k of ["is", "not"]) inner(k, args => { const best = args.split(",").map(x => spec(x.trim())).sort((x, y) => y[0] - x[0] || y[1] - x[1] || y[2] - x[2])[0]; a += best[0]; b += best[1]; c += best[2]; });
  a += (s.match(/#[\w-]+/g) ?? []).length; b += (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) ?? []).length; c += (s.match(/(^|[\s>+~])[a-z][\w-]*/gi) ?? []).length;
  return [a, b, c];
};
const above = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
const block = ID.split("\n").filter(l => l.startsWith(".twod12-type .application.twod12-styled .fr-tab :is(button.fl-b"));
const onRule = block.find(l => l.includes('[aria-pressed="true"]') && !l.includes(":hover"));
check("one block colors every state (rest, hover/active, keyboard, selected, disabled)", block.length === 6 && /:is\(:hover, :active\)/.test(block.join()) && /:focus-visible/.test(block.join()) && /:disabled/.test(block.join()));
check("selected: the filled bronze button and its light ink, never the page's dark ink", /background: var\(--ui-btn-primary-bg\); color: var\(--ui-btn-primary-ink\)/.test(onRule ?? "") && !/fr-tab[^{]*button[^{]*\{[^}]*color: var\(--ui-bg\)/.test(ID));
const mine = spec(onRule.split("{")[0].split(", .twod12-type")[0]);
const rivals = [...TH.matchAll(/^([^{@}\n]*\.fr-tab[^{]*\bbutton[^{]*)\{[^}]*\b(background|color)\b/gm), ...TH.matchAll(/^([^{@}\n]*\.sk button:not\(\.tabbtn\)[^{]*)\{/gm)].flatMap(m => m[1].split(/,(?![^(]*\))/).map(x => x.trim()).filter(Boolean))
  .filter(x => /(^|\s)button(\.on|:not\(\.tabbtn\)|:hover|:focus|:active)?$/.test(x));   // a rule on these buttons, not on another kind (a Version tab, a chip's ×)
const top = rivals.map(x => [x, spec(x)]).sort((x, y) => above(y[1], x[1]))[0];
console.log(`  the selected rule's specificity ${mine.join(",")}; the theme's highest on these buttons ${top[1].join(",")} (${top[0].slice(0, 90)})`);
check("the block is more specific than every theme rule on these buttons (a tie loses to the theme's @scope)", above(mine, top[1]) > 0);
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
