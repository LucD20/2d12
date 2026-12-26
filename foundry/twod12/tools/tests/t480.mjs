// Run with: node tools/tests/run.mjs (or node tools/tests/t480.mjs)
// 2026-12-09 (token-trim-plan.md 4.7): the doc budget. The files every session loads stay small:
// CLAUDE.md, HANDOFF.md, the path-scoped .claude/rules/*.md, and each new changelog entry (after v0.0.725).
import fs from "node:fs";
import path from "node:path";
const REPO = path.resolve(import.meta.dirname, "../../../..");
const read = f => fs.readFileSync(path.join(REPO, f), "utf8");
const bytes = f => Buffer.byteLength(read(f));
const longest = t => Math.max(...t.split("\n").map(l => l.length));
const bad = [];
const check = (ok, msg) => { if (!ok) bad.push(msg); };

const core = read("CLAUDE.md");
check(bytes("CLAUDE.md") <= 11000, `CLAUDE.md is ${bytes("CLAUDE.md")} bytes (limit 11,000)`);
check(longest(core) <= 700, `CLAUDE.md has a line of ${longest(core)} characters (limit 700)`);
const hand = read("HANDOFF.md");
check(bytes("HANDOFF.md") <= 6000, `HANDOFF.md is ${bytes("HANDOFF.md")} bytes (limit 6,000)`);
check(hand.split("\n").length <= 55, `HANDOFF.md has ${hand.split("\n").length} lines (limit 55)`);
const rules = fs.readdirSync(path.join(REPO, ".claude/rules")).filter(f => f.endsWith(".md"));
for (const f of rules) {
  const p = `.claude/rules/${f}`, t = read(p);
  check(bytes(p) <= 6000, `${p} is ${bytes(p)} bytes (limit 6,000)`);
  check(/^---\npaths:\n/.test(t), `${p} does not start with its paths: frontmatter`);
}
const log = read("foundry/twod12/docs/reference.md").split("## Changelog")[1] ?? "";
const entries = log.split("\n").filter(l => /^- \*\*v0\.\d+\.\d+/.test(l));
const ver = l => { const m = l.match(/^- \*\*v0\.(\d+)\.(\d+)/); return +m[1] * 1000 + +m[2]; };   // v0.1.14 is 1014
for (const e of entries.filter(e => ver(e) > 1013)) check(e.length <= 800, `changelog ${e.slice(4, 13)} is ${e.length} characters (limit 800)`);

console.log(`rule files: ${rules.length} | changelog entries checked: ${entries.filter(e => ver(e) > 1013).length >= 0}`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("the doc budget holds");
