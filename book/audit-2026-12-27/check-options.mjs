// The rulebook audit (2026-12-27): checks the planners' files: every id answered once, every edit's old text in its file exactly once, no edit that changes nothing.
// Run: node book/audit-2026-12-27/check-options.mjs 1   (or 2)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../.."), n = process.argv[2];
const J = f => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8")), IN = J(`plan-${n}.json`), OUT = J(`options-${n}.json`); let bad = 0; const say = m => { bad++; console.log(m); };
const edits = (id, L) => { if (!Array.isArray(L)) return say(`${id}: edits isn't a list`); for (const e of L) { let t; try { t = fs.readFileSync(path.join(ROOT, e.file), "utf8"); } catch { say(`${id}: no file ${e.file}`); continue; } if (!/^book\/(rules-src\/\d|cards\/|diagrams\/)/.test(e.file)) say(`${id}: ${e.file} isn't a source of the book`); const k = e.old ? t.split(e.old).length - 1 : 0; if (k !== 1) say(`${id}: old text found ${k} times in ${e.file}: ${String(e.old).slice(0, 80)}`); if (e.old === e.new || e.new == null) say(`${id}: an edit that changes nothing`); } };
const ids = OUT.flatMap(o => [o.id, ...(o.with ?? [])]);
for (const x of IN) { const k = ids.filter(i => i === x.id).length; if (k !== 1) say(`${x.id}: answered ${k} times`); }
for (const o of OUT) {
  const w = IN.find(x => x.id === o.id)?.weight; if (!w) { say(`${o.id}: not in plan-${n}.json`); continue; }
  if (!o.title) say(`${o.id}: no title`);
  if (o.weight === "decision") { if (!o.question || !o.example) say(`${o.id}: needs question and example`); if (!(o.options?.length >= 2)) say(`${o.id}: fewer than 2 options`); if (!Number.isInteger(o.pick) || !o.options?.[o.pick]) say(`${o.id}: pick`); if (!o.why) say(`${o.id}: why`); for (const p of o.options ?? []) { if (!p.label || !p.effect) say(`${o.id}: an option needs label and effect`); edits(o.id, p.edits); } }
  else if (o.foundry) { if (!o.foundry.change || !o.foundry.test) say(`${o.id}: foundry needs change and test`); }
  else { if (!o.edits?.length) say(`${o.id}: no edits`); else edits(o.id, o.edits); }
}
console.log(`${OUT.length} entries for ${IN.length} findings, ${bad} problems`, JSON.stringify(OUT.reduce((a, o) => (a[o.weight] = (a[o.weight] ?? 0) + 1, a), {}))); process.exit(bad ? 1 : 0);
