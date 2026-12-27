// Applies both planners' edits together to a scratch copy of book/ and builds it: once with every pick, once with every first other option, once with every last option.
//   node book/audit-2026-12-27/try-all.mjs SCRATCH-FOLDER
import fs from "node:fs"; import path from "node:path"; import { execSync, spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../.."), OUT = path.resolve(process.argv[2]);
const all = [1, 2].flatMap(n => JSON.parse(fs.readFileSync(`${HERE}/options-${n}.json`, "utf8")));
const ways = { pick: o => o.pick, other: o => o.pick === 0 ? 1 : 0, last: o => o.options.length - 1 };
for (const [name, choose] of Object.entries(ways)) {
  const dir = path.join(OUT, "try-" + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  execSync(`git archive HEAD book foundry/twod12 | tar -x -C "${dir}"`, { cwd: ROOT, shell: "/bin/bash" }); let n = 0, bad = 0;
  for (const o of all) for (const e of (o.options ? o.options[choose(o)].edits : o.edits) ?? []) {
    const f = path.join(dir, e.file.startsWith("book/") ? e.file : "book/" + e.file), t = fs.readFileSync(f, "utf8"), c = t.split(e.old).length - 1;
    if (c !== 1) { bad++; console.log(name, o.id, e.file, "old text found", c, "times:", e.old.slice(0, 90)); continue; }
    fs.writeFileSync(f, t.replace(e.old, () => e.new)); n++;
  }
  for (const f of execSync(`find "${dir}/book/cards" -name '*.json'`, { encoding: "utf8" }).trim().split("\n")) JSON.parse(fs.readFileSync(f, "utf8"));
  const b = spawnSync("python3", ["build_rules.py"], { cwd: dir + "/book", encoding: "utf8" });
  console.log(name, n, "edits,", bad, "clashes, build exit", b.status, "|", (b.stdout + b.stderr).trim().split("\n").slice(-4).join(" | ").slice(0, 500));
}
