// Runs every test in this folder: node tools/tests/run.mjs [t12 t44 ...] [--update] [--strict] [--jobs=N]
// Several at a time (Lucas, 2026-12-26: "Speed them up"), each in its own process: one and a half times the computer's cores, or N. The report stays in the tests' order.
// A test FAILS if it throws. A test whose printed output differs from expected/<name>.txt is reported as CHANGED:
// look at the difference; if the change is intended, accept it with --update (all) or --update <name>.
// The tests use small stand-ins for Foundry, so they check the system's logic, not what Foundry shows.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const dir = fileURLToPath(new URL(".", import.meta.url));
const root = fileURLToPath(new URL("../../", import.meta.url));   // printed paths become <root>/, so outputs match on any machine
const update = process.argv.includes("--update");
const strict = process.argv.includes("--strict");
const only = process.argv.slice(2).filter(a => !a.startsWith("--"));
const num = f => parseInt(f.slice(1), 10);
const files = readdirSync(dir).filter(f => /^t\d+[a-z]?\.mjs$/.test(f))
  .filter(f => !only.length || only.includes(f.replace(".mjs", "")))
  .sort((a, b) => num(a) - num(b) || a.localeCompare(b));
mkdirSync(join(dir, "expected"), { recursive: true });
const jobs = Math.max(1, Number(process.argv.find(a => a.startsWith("--jobs="))?.slice(7)) || Math.ceil(availableParallelism() * 1.5));   // half as many again as the cores: some tests mostly wait
const runOne = f => new Promise(done => {
  const p = spawn(process.execPath, [join(dir, f)], { stdio: ["ignore", "pipe", "pipe"] }), out = [], err = [];
  p.stdout.on("data", d => out.push(d)); p.stderr.on("data", d => err.push(d));
  p.on("error", e => done({ status: 1, out: String(e) }));
  p.on("close", status => done({ status, out: Buffer.concat(out).toString("utf8") + Buffer.concat(err).toString("utf8") }));
});
const FIRST = ["t738.mjs", "t637.mjs", "t751.mjs"];   // the longest: started first, so none is left running by itself at the end
const ALONE = ["t502.mjs"];                           // measures time: runs by itself, after the others
const queue = [...FIRST.filter(f => files.includes(f)), ...files.filter(f => !FIRST.includes(f) && !ALONE.includes(f))], results = new Map();
await Promise.all(Array.from({ length: jobs }, async () => { for (let f; (f = queue.shift());) results.set(f, await runOne(f)); }));
for (const f of files.filter(x => ALONE.includes(x))) results.set(f, await runOne(f));
let fail = 0, changed = 0;
for (const f of files) {
  const name = f.replace(".mjs", ""), r = results.get(f);
  const out = r.out.split(root).join("<root>/");
  const exp = join(dir, "expected", `${name}.txt`);
  if (r.status !== 0) { fail++; console.log(`FAIL     ${name}\n${out.trim().split("\n").slice(0, 6).join("\n")}\n`); continue; }
  if (update) { writeFileSync(exp, out); continue; }
  if (existsSync(exp) && readFileSync(exp, "utf8") !== out) { changed++; console.log(`CHANGED  ${name}  (compare with expected/${name}.txt; accept with --update ${name})`); }
}
console.log(`${files.length} tests: ${files.length - fail - changed} ok, ${changed} changed, ${fail} failed${update ? " (expected outputs saved)" : ""}`);
process.exit(fail || (strict && changed) ? 1 : 0);
