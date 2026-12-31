// Run with: node tools/tests/run.mjs t806 (build the packs first)
// v0.1.66 (Lucas: "Yes" to the eleven that had gone out of date unseen): t637 runs the headless tests that foundry/tested-by-code.md lists; this
// runs the others of tools/tests/checklist/ (their runs in Foundry passed, so they left the lists), so that none rots without a red line.
import fs from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url)), dir = `${ROOT}tools/tests/checklist/`;
const listed = new Set([...fs.readFileSync(`${ROOT}../tested-by-code.md`, "utf8").matchAll(/^### (\S+)/gm)].map(m => m[1]));
const queue = fs.readdirSync(dir).filter(f => f.endsWith(".mjs") && !f.startsWith("_") && f !== "run.mjs").map(f => f.slice(0, -4)).filter(id => !listed.has(id)), count = queue.length, bad = [];
const run = id => new Promise(ok => {
  const p = spawn(process.execPath, [`${dir}${id}.mjs`]); let out = "";
  p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { out += d; });
  p.on("close", code => {
    const red = [...out.matchAll(/^FAIL (.*)$/gm)].map(m => m[1]);
    ok(code !== 0 || !/^VERDICT /m.test(out) ? `it threw: ${out.trim().split("\n").slice(-3).join(" | ").slice(0, 300)}` : red.length ? `red: ${red.join(" / ").slice(0, 400)}` : "");
  });
});
await Promise.all(Array.from({ length: 2 }, async () => { while (queue.length) { const id = queue.shift(), why = await run(id); if (why) bad.push(`${id}: ${why}`); } }));
for (const l of bad.sort()) console.log(l);
console.log("every headless test that no list names is green:", !bad.length && count > 0);
if (bad.length) process.exit(1);
