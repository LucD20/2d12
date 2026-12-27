// The rulebook audit (2026-12-27): checks each finding's shape and that every quote is in its file, word for word.
// Run from the repo's root: node book/audit-2026-12-27/check.mjs [findings/file.json ...]   (none: all of them)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
const files = process.argv.slice(2).length ? process.argv.slice(2).map(f => path.resolve(f)) : fs.readdirSync(HERE + "/findings").filter(f => f.endsWith(".json")).map(f => HERE + "/findings/" + f);
const cache = new Map(), read = f => { if (!cache.has(f)) { try { cache.set(f, fs.readFileSync(path.join(ROOT, f), "utf8")); } catch { cache.set(f, null); } } return cache.get(f); };
const KIND = ["contradiction", "undefined-word", "two-readings", "missing-rule", "stale", "wrong-example", "card-vs-rule", "foundry-vs-book", "wording", "typo"], WEIGHT = ["decision", "fix", "tidy"];
let bad = 0, n = 0; const ids = new Set(), count = {};
for (const f of files) {
  let L; try { L = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { console.log(`${path.basename(f)}: not JSON: ${e.message}`); bad++; continue; }
  for (const x of L) {
    n++; const say = m => { bad++; console.log(`${x.id}: ${m}`); };
    if (!x.id || ids.has(x.id)) say("no id, or the id is used twice"); ids.add(x.id);
    if (!KIND.includes(x.kind)) say(`kind "${x.kind}"`); if (!WEIGHT.includes(x.weight)) say(`weight "${x.weight}"`);
    if (!x.problem || !x.where) say("needs where and problem");
    if (!x.quotes?.length) say("no quotes");
    for (const q of x.quotes ?? []) { const t = read(q.file); if (t == null) say(`no file ${q.file}`); else if (!q.quote || !t.includes(q.quote)) say(`quote not in ${q.file}: ${String(q.quote).slice(0, 90)}`); }
    count[x.kind] = (count[x.kind] ?? 0) + 1;
  }
}
console.log(`${n} findings, ${bad} problems`, JSON.stringify(count)); process.exit(bad ? 1 : 0);
