// Run with: node tools/tests/run.mjs t636 (build the packs first)
// v0.0.948 (Lucas, 2026-12-23: "Short runs"): the checks that need nobody. Every test of foundry/tested-by-code.md has its headless test in
// tools/tests/checklist/<id>.mjs; this runs them all, so before every release. One that goes red, has no file or checks nothing fails here.
import fs from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url)), dir = `${ROOT}tools/tests/checklist/`;
globalThis.foundry ??= {};
const C = await import(new URL("../../module/checklist.mjs", import.meta.url).href);
const md = f => C.parseChecklist(fs.readFileSync(`${ROOT}../${f}`, "utf8"));
const code = C.flatItems(md("tested-by-code.md")), asked = new Set(C.flatItems(md("to-test.md")).map(x => x.id));
// Open bugs these tests found (foundry/foundry-backlog.md, "FOUND BY THE HEADLESS TESTS"): id -> its FAIL lines' start. Take a line out with its fix.
const KNOWN = {
  "n936-classes": ["Weaponmaster: with every choice pressed", "Sorcerer: with every choice pressed"],
  "n937-woven": ["cast on the orc", "cast on the wolf", "the orc's Borrowed Pace, there until then"],
  "n936-gate-spells": ["switched in the same turn"],
  "n938-zero-ap": ["and none of them gives her a movement"],
  "n936-weaponmaster": ["the next Basic Attack's window", "the orc again: the window"],
  "n937-overcast-cap": ["the window's Distance shows +4"]
};
const run = id => new Promise(ok => {
  if (!fs.existsSync(`${dir}${id}.mjs`)) return ok({ id, why: "no test file" });
  const p = spawn(process.execPath, [`${dir}${id}.mjs`]); let out = "";
  p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { out += d; });
  p.on("close", code => {
    const v = out.match(/^VERDICT (\S+)/m)?.[1], red = [...out.matchAll(/^FAIL (.*)$/gm)].map(m => m[1]), known = KNOWN[id] ?? [];
    const news = red.filter(l => !known.some(k => l.startsWith(k))), fixed = known.filter(k => !red.some(l => l.startsWith(k)));
    ok({ id, why: code !== 0 || !v ? `it threw: ${out.trim().split("\n").slice(-3).join(" | ").slice(0, 300)}` : v.startsWith("manual") ? "it checks nothing" : v.includes("stale") ? "its text is out of date"
      : news.length ? `red: ${news.join(" / ").slice(0, 400)}` : fixed.length ? `fixed: take "${fixed.join('", "')}" out of KNOWN` : "" });
  });
});
const queue = code.map(x => x.id), res = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) res.push(await run(queue.shift())); }));
const bad = res.filter(r => r.why).sort((a, b) => a.id.localeCompare(b.id));
for (const r of bad) console.log(`${r.id}: ${r.why}`);
console.log("every test of tested-by-code.md is green, but for the open bugs named here:", !bad.length && code.length > 0);
console.log("none of them is on Lucas's list too:", !code.some(x => asked.has(x.id)));
console.log("each is written in steps:", code.every(x => !C.stepProblems(x).length));
console.log("open bugs:", Object.keys(KNOWN).join(", "));
if (bad.length) process.exit(1);
