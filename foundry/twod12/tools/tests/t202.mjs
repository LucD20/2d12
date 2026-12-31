// Run with: node tools/tests/run.mjs (or node tools/tests/t202.mjs)
// v0.0.263 (Lucas, after v0.0.262): a Grant's "On a Tier X, the target's next damage is halved" (X a choice: 1+, 2+, 3, a Critical, any result;
// the old halfT3 read as Tier 3), a Grant's Critical row for the granted use's card, and the Versions editor opening an effect by its name.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.foundry ??= { utils: {} };
const src = f => fs.readFileSync(ROOT + f, "utf8");
console.log("the half rider is gone (the Effects cleanup):", !fs.existsSync(ROOT + "module/halfhint.mjs"));
const rq = src("module/rulequery.mjs"), fxs = src("module/fxsheet.mjs"), ac = src("module/actions.mjs");
console.log("a rider's line is read from its rule:", rq.includes('text: String(a?.text ?? "").trim()'));   // v0.0.264 / v0.0.606
console.log("the editor: the result, what happens, the line:", fxs.includes("tierRiders.${i}.tiers") && fxs.includes("tierRiders.${i}.onCritical") && fxs.includes("fr-dent"));
console.log("the granted use's card gets the line:", ac.includes("if (opts.grant?.grant) { version = withGrantLine(version, opts.grant.grant); plain ="));
console.log("the Versions editor opens an effect by its name:", "retired in v0.0.415 (pack CL: the Versions editor; the Action sheet edits the Versions)");
