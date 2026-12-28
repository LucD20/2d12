// Applies Lucas's answers (answers.json) to the book and the cards.   node book/audit-2026-12-27/apply.mjs [--dry]
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../.."), J = f => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
const ANS = J("answers.json"), dry = process.argv.includes("--dry"), text = {}; let n = 0, bad = 0; const skipped = [];
const OWN = { "R1-002": [
  { file: "book/rules-src/04-health.md", old: "- While Unconscious and not Dying nor Shattered, every hour you remove damage equal to what one of your Rally Points removes.", new: "- **Down and Unconscious, and neither Dying nor Shattered:** after 1 hour you remove damage equal to what one of your Rally Points removes, or more if you need it to no longer be Down, and you wake up." }] };
for (const o of [...J("options-1.json"), ...J("options-2.json")]) {
  const a = ANS[o.id] ?? { choice: 0 };
  if (a.hold || (!o.options && a.choice === 1)) { skipped.push(o.id); continue; }
  for (const e of (a.own ? OWN[o.id] : o.options ? o.options[a.choice].edits : o.edits) ?? []) {
    const f = path.join(ROOT, e.file.startsWith("book/") ? e.file : "book/" + e.file); text[f] ??= fs.readFileSync(f, "utf8");
    if (text[f].split(e.old).length !== 2) { bad++; console.log("NOT ONCE", o.id, e.file, e.old.slice(0, 80)); continue; }
    text[f] = text[f].replace(e.old, () => e.new); n++;
  }
}
for (const [f, t] of Object.entries(text)) if (f.endsWith(".json")) JSON.parse(t);
if (!dry && !bad) for (const [f, t] of Object.entries(text)) fs.writeFileSync(f, t);
console.log(n, "edits in", Object.keys(text).length, "files,", bad, "problems; not applied:", skipped.join(", "));
