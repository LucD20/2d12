// The rulebook audit (2026-12-27): merges the findings that say the same thing and splits the rest for the two checkers.
// Run from anywhere: node book/audit-2026-12-27/merge.mjs   -> merged.json (every finding once), check-1.json and check-2.json (bare claims, no reasoning)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), J = f => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
/** kept id: the ids that say the same */
const SAME = {
  "R1-003": ["C1-015"], "R1-011": ["R4-007"], "R1-018": ["R4-022"], "R3-007": ["C2-009"], "R3-008": ["C2-013"], "R3-010": ["C2-015"], "R3-013": ["C2-022"],
  "R3-014": ["C2-017"], "R3-019": ["C2-020"], "R4-003": ["C1-008"], "R4-006": ["C1-012"], "R4-008": ["C1-021", "R4-030"], "R4-017": ["C1-024"], "R4-018": ["R2-021"],
  "R4-019": ["C1-009"], "R4-027": ["C1-023", "C2-019"], "R4-028": ["C2-018"], "C1-001": ["R4-029"], "C1-002": ["R4-005"], "C1-005": ["R1-012"], "C1-025": ["R4-031"],
  "C2-004": ["R4-025"], "X1-002": ["C2-010"], ...(fs.existsSync(path.join(HERE, "same-2.json")) ? J("same-2.json") : {}),
};
const all = new Map(); for (const f of fs.readdirSync(HERE + "/findings").filter(f => f.endsWith(".json")).sort()) for (const x of J("findings/" + f)) all.set(x.id, x);
const gone = new Set(Object.values(SAME).flat()); for (const id of [...Object.keys(SAME), ...gone]) if (!all.has(id)) throw new Error("no finding " + id);
const out = [];
for (const x of all.values()) {
  if (gone.has(x.id)) continue; const twins = (SAME[x.id] ?? []).map(id => all.get(id));
  const quotes = [...x.quotes]; for (const t of twins) for (const q of t.quotes) if (!quotes.some(o => o.file === q.file && (o.quote.includes(q.quote) || q.quote.includes(o.quote)))) quotes.push(q);
  out.push({ ...x, quotes, ...(twins.length ? { alsoFound: twins.map(t => ({ id: t.id, problem: t.problem })) } : {}) });
}
fs.writeFileSync(HERE + "/merged.json", JSON.stringify(out, null, 1));
// Checker 1: the Core Rules' chapters, magic, the Glossary. Checker 2: cards, creatures, gear, Foundry.
const part = x => /^R1|^R2|^R4|^X1|^P1/.test(x.id) ? 1 : 2;
for (const n of [1, 2]) fs.writeFileSync(`${HERE}/check-${n}.json`, JSON.stringify(out.filter(x => part(x) === n).map(x => ({ id: x.id, where: x.where, weight: x.weight, claim: x.problem, readings: x.readings, quotes: x.quotes, alsoClaimed: x.alsoFound?.map(t => t.problem) })), null, 1));
console.log(`${all.size} findings, ${gone.size} merged away, ${out.length} left; checker 1: ${out.filter(x => part(x) === 1).length}, checker 2: ${out.filter(x => part(x) === 2).length}`);
