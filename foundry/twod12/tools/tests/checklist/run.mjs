// Runs the checklist tests of this folder (one file a test id of foundry/to-test.md: <id>.mjs) and prints one line a test of the checklist.
//   node tools/tests/checklist/run.mjs                 all of them, then the tests of to-test.md that have no file
//   node tools/tests/checklist/run.mjs n886-strained   only these
//   node tools/tests/checklist/run.mjs --report        also writes report.md (the table and each test's lines) beside this file
// Needs packs/_source: in foundry/, `node twod12/tools/build-packs.mjs` (it writes the sources even when the Foundry CLI is missing).
// A test's verdict (its last line, VERDICT ...): auto-pass / auto-fail (nothing left to look at), partial-pass / partial-fail (the logic is
// checked, EYES lines say what is still Lucas's), manual (nothing a test can check). CRASH: the test itself threw (the kit or the test is wrong).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)), root = path.resolve(dir, "../../..");
const args = process.argv.slice(2), only = args.filter(a => !a.startsWith("--")), report = args.includes("--report");
const list = JSON.parse(fs.readFileSync(path.join(root, "checklist.json"), "utf8"));
globalThis.foundry ??= {};
const { parseChecklist } = await import(new URL("../../../module/checklist.mjs", import.meta.url).href);
const byCode = parseChecklist(fs.readFileSync(path.join(root, "../tested-by-code.md"), "utf8"));   // v0.0.949: what never reaches Lucas's list
const items = [...byCode.groups, ...(list.groups ?? [])].flatMap(g => g.items.map(it => ({ ...it, group: g.name })));
const files = fs.readdirSync(dir).filter(f => f.endsWith(".mjs") && !f.startsWith("_") && f !== "run.mjs").map(f => f.replace(/\.mjs$/, ""));
const rows = [], counts = {};
for (const it of items) {
  if (only.length && !only.includes(it.id)) continue;
  if (!files.includes(it.id)) { rows.push({ ...it, verdict: "no-test", lines: [] }); counts["no-test"] = (counts["no-test"] ?? 0) + 1; continue; }
  const r = spawnSync(process.execPath, [path.join(dir, `${it.id}.mjs`)], { encoding: "utf8", timeout: 120000 });
  const out = ((r.stdout ?? "") + (r.stderr ?? "")).split(path.resolve(root, "../..") + "/").join("<repo>/");
  const lines = out.split("\n").filter(Boolean), v = lines.findLast(l => l.startsWith("VERDICT "));
  const verdict = r.status !== 0 || !v ? "CRASH" : v.split(" ")[1];
  rows.push({ ...it, verdict, lines, summary: v ?? lines.slice(-3).join(" | ") });
  counts[verdict] = (counts[verdict] ?? 0) + 1;
}
for (const f of files) if (!items.some(it => it.id === f) && (!only.length || only.includes(f))) rows.push({ id: f, group: "(not on the checklist any more)", title: "", verdict: "stale", lines: [] });
let group = "";
for (const r of rows) {
  if (r.group !== group) { group = r.group; console.log(`\n## ${group}`); }
  console.log(`${r.verdict.padEnd(13)} ${r.id}${r.rev > 1 ? ` (Rev ${r.rev})` : ""}  ${r.title ?? ""}`);
  for (const l of r.lines) if (/^(FAIL|EYES|STALE) /.test(l) || r.verdict === "CRASH") console.log(`              ${l.slice(0, 300)}`);
}
console.log(`\n${rows.length} tests of the checklist: ${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(", ")}`);
if (report) {
  const md = [`# The checklist's automated tests: results`, ``, `Built from foundry/twod12/checklist.json (system ${JSON.parse(fs.readFileSync(path.join(root, "system.json"), "utf8")).version}). ${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(", ")}.`, ``, `| Test | Group | Verdict | Left for Lucas |`, `|---|---|---|---|`];
  for (const r of rows) md.push(`| \`${r.id}\` | ${r.group.replace(/^Playtest: /, "")} | ${r.verdict} | ${r.lines.filter(l => /^(EYES|STALE|FAIL) /.test(l)).map(l => l.replace(/^EYES /, "").replace(/^STALE /, "Out of date: ").replace(/^FAIL /, "FAILED: ")).join(" / ").replace(/\|/g, "\\|") || (r.verdict === "no-test" ? "all of it" : "")} |`);
  md.push(``);
  for (const r of rows) if (r.lines.length) md.push(`## ${r.id} (${r.verdict})`, ``, "```", ...r.lines, "```", ``);
  fs.writeFileSync(path.join(dir, "report.md"), md.join("\n"));
  console.log("report.md written");
}
process.exit(rows.some(r => r.verdict === "CRASH") ? 1 : 0);
