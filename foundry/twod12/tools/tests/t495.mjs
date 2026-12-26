// Run with: node tools/tests/run.mjs (or node tools/tests/t495.mjs)
// v0.0.738 (the engine, Stage 2: sparse rules): items store their rules sparse, so nothing in module/ reads an item's rules raw. Every `.rules` read
// outside the model (fxrules.mjs) and the query layer (rulequery.mjs, passives.mjs) goes through itemRules / effectRules / normRule, counts them
// (a length), or is in the list below (with why). A new raw read fails here: read it through rulequery.mjs.
import fs from "node:fs";
const ROOT = new URL("../../", import.meta.url).pathname;
const OWN = new Set(["fxrules.mjs", "rulequery.mjs", "passives.mjs"]);
// "file: a piece of the line": why the read is safe
const ALLOW = {
  "item-sheet.mjs: raw: s.rules": "v0.1.3: the rules as written, only for their issues (fxsheet.mjs asStored): what itemRules gives has only good values",
  "itemcode.mjs: v.rules": "v0.1.12: { } shows an item's rules as they are written",
  "fxsheet.mjs: w.rules": "the editor's working copy (normalized when it is made: fxsheet.mjs work())",
  "classsheet.mjs: c?.rules": "the hook cards item-sheet.mjs builds with itemRules",
  "effects.mjs: chosen.rules": "chosenBlock's output, from normalized rules",
  "fxsync.mjs: old.source?.rules": "an applied effect's full copy (old.rules too)",
  "drag.mjs: system.rules": "an applied effect's full source copy (rebuilt with itemRules when it has none)",
  "actor-sheets.mjs: p.rules.map(rungOf)": "passiveSources' rules (passives.mjs normalizes them); v0.0.750: a placed Zone holds `inside`, not rules",
  "config.mjs: twod12?.rules": "an applied effect's flag (full)",
  "folksheet.mjs: ${m.rules}": "the Rules tab's HTML, not rules",
  "fxsync.mjs: flags.${F}.rules`]": "writes an applied effect's full rules"
};
const ok = l => /normRule|itemRules|effectRules|sparseRule/.test(l) || /\.rules\??\.length|\.rules \?\? \[\]\)\.length|rules\?\.length/.test(l.replace(/\(\s*sys\.rules \?\? \[\]\)\.length/g, ".rules.length"));
const raw = [], used = new Set();
for (const f of fs.readdirSync(`${ROOT}module`).filter(f => f.endsWith(".mjs") && !OWN.has(f))) {
  fs.readFileSync(`${ROOT}module/${f}`, "utf8").split("\n").forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    if (!/\.rules\b/.test(code) || /^\s*\*/.test(code) || ok(code)) return;
    const hit = Object.keys(ALLOW).find(k => { const [file, bit] = k.split(": "); return file === f && code.includes(bit); });
    if (hit) { used.add(hit); return; }
    raw.push(`${f}:${i + 1}: ${code.trim().slice(0, 120)}`);
  });
}
console.log("raw rule reads outside the query layer:", raw.length);
for (const r of raw) console.log("  ", r);
const stale = Object.keys(ALLOW).filter(k => !used.has(k));
console.log("allowed reads:", Object.keys(ALLOW).length, "| each still in the code:", !stale.length, stale.join("; "));
const pq = fs.readFileSync(`${ROOT}module/passives.mjs`, "utf8");
console.log("passives.mjs normalizes what it extracts:", /normRules\(rulesRaw\)\.map\(/.test(pq));
if (raw.length || stale.length) throw new Error("t495: a raw read of an item's rules");
