// Run with: node tools/tests/run.mjs (or node tools/tests/t737.mjs)
// v0.1.FX (the Effects review; C21, R36, R37, M13, M14): what nothing called is gone everywhere (a function only its test called reads as a way to
// do something), what was kept on purpose is still there, and a table written in two files is written once.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
let bad = 0;
const check = (label, ok, why = "") => { console.log(`${ok ? "ok" : "FAIL"} ${label}${ok ? "" : ` (${why})`}`); if (!ok) bad++; };
const files = [];
const walk = (d, ext) => { for (const f of fs.readdirSync(ROOT + d, { withFileTypes: true })) { const p = `${d}/${f.name}`; if (f.isDirectory()) { if (!/^(expected|node_modules)$/.test(f.name)) walk(p, ext); } else if (ext.test(f.name) && f.name !== "t737.mjs") files.push([p, fs.readFileSync(ROOT + p, "utf8")]); } };
walk("module", /\.mjs$/); walk("templates", /\.(hbs|html)$/); walk("tools", /\.mjs$/);
files.push(["docs/EFFECTS-PROTOCOL.md", fs.readFileSync(`${ROOT}docs/EFFECTS-PROTOCOL.md`, "utf8")]);
const where = (re, dir = "") => files.filter(([p, s]) => p.startsWith(dir) && re.test(s)).map(([p]) => p);

for (const n of ["byClass", "termNames", "FORMULA_FUNCS", "reactionsOff", "hookOn", "hasTraits", "allSpent", "spendable", "factWordsOf", "valuedHud", "panelCardHtml"]) { const l = files.filter(([p, s]) => new RegExp(p.startsWith("tools/tests/") ? `\\.${n}\\(` : `\\b${n}\\b`).test(s)).map(([p]) => p); check(`${n} is gone`, !l.length, l.join(", ")); }
check("one effectNumber: the map's (tokenfx.mjs)", where(/function effectNumber\b/, "module/").join() === "module/tokenfx.mjs", where(/function effectNumber\b/, "module/").join());
// kept by the review: each has a use, or is the one builder of its kind
for (const [f, n] of [["fxrules", "ADD_MENU"], ["fxrules", "zoneDefault"], ["fxrules", "sparseEnds"], ["fxrules", "sparseIfAppliedAgain"], ["fxrules", "sparseZone"], ["facts", "whenIssues"], ["rulequery", "standingFacts"], ["bonus", "extraChoices"]])
  check(`${n} stays (${f}.mjs)`, new RegExp(`export (const|function) ${n}\\b`).test(files.find(([p]) => p === `module/${f}.mjs`)[1]));
// written once: the lists the check, the editor and the reader must agree on
const once = (label, re, home) => { const l = where(re, "module/"); check(`${label}: once, in ${home}`, l.join() === `module/${home}`, l.join(", ")); };
once("the subjects only an Effect has", /const \w+ = \["origin", "cause", "aim"\]/, "facts.mjs");
once("the number tests", /const NUM_OPS = /, "facts.mjs");
once("a Reaction's kind", /reactionKind === "interrupt" \? "interrupt" : "trigger"\)/, "fxlines.mjs");
once("a Reaction's moment", /momentOf = s =>/, "fxlines.mjs");
once("the rule editor's select", /const sel = [^\n]*data-fr-in/, "fxsheet.mjs");
once("the rule editor's text box", /const text = [^\n]*data-fr-in/, "fxsheet.mjs");
once("whose turn is this creature's", /ownIndex = \(/, "automation.mjs");
once("a name without \"Effect: \"", /shortName = n =>/, "rulequery.mjs");
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG ??= {}; globalThis.Combat ??= class {};
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: c => c, DialogV2: {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
await import(new URL("../../module/config.mjs", import.meta.url).href);
const E = await import(new URL("../../module/effects.mjs", import.meta.url).href), RQ = await import(new URL("../../module/rulequery.mjs", import.meta.url).href);
check("effects.mjs still gives shortName to the files that read it there", E.shortName === RQ.shortName && E.shortName("Effect: Goaded") === "Goaded");
console.log(bad ? `${bad} FAILED` : "all ok");
process.exit(bad ? 1 : 0);
