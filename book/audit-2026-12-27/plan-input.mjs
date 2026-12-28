// The rulebook audit (2026-12-27): the checkers' verdicts put on the merged findings, split for the two planners.   node book/audit-2026-12-27/plan-input.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), J = f => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
const V = new Map([...J("verdicts-1.json"), ...J("verdicts-2.json")].map(v => [v.id, v]));
/** Claude's changes to a verdict's weight, each with its reason */
const WEIGHT = {
  "R1-018": ["decision", "the checker found the two places disagree and that neither is plainly right"],
  "R1-002": ["decision", "open in the backlog since 2026-11-07; it changes how sleep works, so it is asked again here"],
  "R1-006": ["decision", "Lucas decided an order must be written (2026-11-19) and it never was: the order itself is his to choose"],
};
/** known and left where it is already open; not asked again */
const LEFT = ["R2-009", "R4-009", "C1-001", "C1-016"];
/** asked together, as one question */
const WITH = { "R2-016": ["C2-001"] };
const out = J("merged.json").filter(x => V.get(x.id).verdict !== "refuted" && !LEFT.includes(x.id)).map(x => { const v = V.get(x.id); return { id: x.id, where: x.where, weight: WEIGHT[x.id]?.[0] ?? v.weight, importance: v.importance, claim: v.corrected || x.problem, original: v.corrected ? x.problem : undefined, readings: x.readings, quotes: x.quotes, checker: v.reason, decided: v.decided, testable: x.testable, askTogetherWith: WITH[x.id] }; });
const one = x => /^R1|^R2|^R4|^X1|^P1/.test(x.id) || x.id === "C2-001"; const put = (f, L) => fs.writeFileSync(`${HERE}/${f}`, JSON.stringify(L, null, 1));
put("plan-1.json", out.filter(one)); put("plan-2.json", out.filter(x => !one(x)));
for (const [n, L] of [["planner 1", out.filter(one)], ["planner 2", out.filter(x => !one(x))]]) console.log(n, L.length, JSON.stringify(L.reduce((a, x) => (a[x.weight] = (a[x.weight] ?? 0) + 1, a), {})));
