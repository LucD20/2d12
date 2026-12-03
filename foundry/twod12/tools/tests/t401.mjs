// Run with: node tools/tests/run.mjs (or node tools/tests/t401.mjs)
// v0.0.618 (Lucas's report on v0.0.617: judge-down-line, wall-tolerance and mg-pt23-log came back "answered on v0.0.616", not asked again: a test
// with no Rev line is Rev 1, so their first "Rev: 1" changed nothing): an answer older than the test's own version reopens it (checklist.mjs).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} }; globalThis.game = { settings: { get: () => false }, user: { id: "u" } };
const C = await import(ROOTURL + "module/checklist.mjs");
const it = { id: "judge-down-line", v: "v0.0.617", rev: 1 };
console.log("answered on v0.0.616, the test now v0.0.617:", C.stateOf(it, { "judge-down-line": { r: "fail", rev: 1, ver: "0.0.616" } }),
  "| answered on v0.0.617:", C.stateOf(it, { "judge-down-line": { r: "fail", rev: 1, ver: "0.0.617" } }),
  "| on a later version:", C.stateOf(it, { "judge-down-line": { r: "pass", rev: 1, ver: "0.0.618" } }),
  "| an old Rev:", C.stateOf({ ...it, rev: 2 }, { "judge-down-line": { r: "pass", rev: 1, ver: "0.0.618" } }),
  "| no version saved (an old world):", C.stateOf(it, { "judge-down-line": { r: "pass", rev: 1 } }),
  "| 0.0.99 < 0.0.100:", C.olderThanTest({ v: "v0.0.100" }, { ver: "0.0.99" }));
const md = fs.readFileSync(ROOT + "../to-test.md", "utf8");
console.log("every test in to-test.md has its version:", C.flatItems(C.parseChecklist(md)).every(x => /^v\d+\.\d+\.\d+$/.test(x.v)));
