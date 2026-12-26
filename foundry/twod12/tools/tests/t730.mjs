// Run with: node tools/tests/run.mjs t730 (build the packs first)
// v0.1.FX (Effects review H9): a rule stored without an id (every shipped armor's, a macro's) can be opened and removed on its sheet. normRule gave it
// a new id at every read, so the id the sheet drew was never the id a click found. Now fxrules.mjs normRules names it by its place, the same at every
// read, and tools/content.mjs writes an id for the rules of every item type.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const mod = m => import(new URL(`../../module/${m}.mjs`, import.meta.url).href);
const RQ = await mod("rulequery"), V = await mod("fxsheet");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };
const ids = l => l.map(r => r.id);

console.log("--- 1. the same id at every read");
const rolls = { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }, sys = { rules: [rolls, { ...rolls, id: "p3" }, rolls, { ...rolls, id: "mine" }] };
check("an item's rules, read twice", JSON.stringify(ids(RQ.itemRules(sys))) === JSON.stringify(ids(RQ.itemRules(sys))), [ids(RQ.itemRules(sys)), ids(RQ.itemRules(sys))]);
console.log("     its ids:", ids(RQ.itemRules(sys)).join(", "));
check("no two are the same", new Set(ids(RQ.itemRules(sys))).size === 4);
const applied = () => ({ flags: { twod12: { rules: [rolls] } }, getFlag(s, k) { return this.flags[s]?.[k]; } });
check("an applied Effect's too", ids(RQ.effectRules(applied()))[0] === ids(RQ.effectRules(applied()))[0]);

console.log("--- 2. on the sheet: the row drawn is the row a click opens");
const rid = html => /class="fl-rule[^"]*" data-rid="([^"]+)"/.exec(html)?.[1];
for (const host of ["armor", "feature"]) {
  const first = V.fxTabHtml({ host, name: "X", rules: [rolls] }), sel = rid(first), next = V.fxTabHtml({ host, name: "X", rules: [rolls], sel });
  check(`${host}: opened, with its Delete`, next.includes("is-open") && next.includes(`data-fr="del" data-rid="${sel}"`), sel);
}

console.log("--- 3. the shipped items");
const none = {};
let n = 0;
const read = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = new URL(f.name + (f.isDirectory() ? "/" : ""), d); if (f.isDirectory()) { read(p); continue; } if (!f.name.endsWith(".json")) continue; const doc = JSON.parse(fs.readFileSync(p, "utf8")); for (const it of [doc, ...(doc.items ?? [])]) for (const r of it.system?.rules ?? []) { n++; if (!r.id) none[it.type] = (none[it.type] ?? 0) + 1; } } };
read(new URL("../../packs/_source/", import.meta.url));
check(`every rule in the packs has an id (${n > 200 ? "more than 200" : n} read)`, n > 200 && !Object.keys(none).length, none);
console.log(fails ? `${fails} FAILED` : "all ok");
process.exitCode = fails ? 1 : 0;
