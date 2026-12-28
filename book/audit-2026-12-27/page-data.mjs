// The rulebook audit (2026-12-27): the answer page's data, from the planners' options.   node book/audit-2026-12-27/page-data.mjs  -> page/findings.json
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), J = f => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
const IN = new Map([...J("plan-1.json"), ...J("plan-2.json")].map(x => [x.id, x])), RANK = { decision: 0, fix: 1, tidy: 2, foundry: 3 };
const X = J("extras.json");
const out = [...J("options-1.json"), ...J("options-2.json")].map(o => { const sec = o.weight === "decision" ? "decision" : o.foundry ? "foundry" : o.weight; return { sec, where: IN.get(o.id).where, look: X.look[o.id], together: X.together[o.id], ...o }; });
out.sort((a, b) => RANK[a.sec] - RANK[b.sec] || (b.importance ?? 0) - (a.importance ?? 0));
fs.writeFileSync(HERE + "/page/findings.json", JSON.stringify(out, null, 1)); console.log(out.length, JSON.stringify(out.reduce((a, x) => (a[x.sec] = (a[x.sec] ?? 0) + 1, a), {})));
