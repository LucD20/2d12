// Run with: node tools/tests/run.mjs t637 (build the packs first)
// v0.0.949 (Lucas, 2026-12-23: "Short runs"): the checks that need nobody. Every test of foundry/tested-by-code.md has its headless test in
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
  "n954-action-rows": ["each of Smite's two chips"],
  "w949-sylwen-looks": ["through the rubble too: the square past it"],
  "n1001-drag": ["the open HUD says so by itself: its button reads Drag again"],
  "fx10-trail-light": ["a Trail down and to the left holds only"],
  "n869-heat-haze-cover": ["0 AP from the roll dialog: no Area", "0 AP from the Token HUD: the same"],
  "fx10-own-fire": ["with an orc in it too, the area takes them both"],
  "w949-ragde-looks": ["Heat Haze's 0 AP, used first", "the 1 AP after that 0 AP", "with \"You too\" on and an orc", "on another creature's turn the 0 AP"],
  "ash-acolyte": ["a Bite that misses gives the Evade 1 too"],
  "last-gasp": ["her Evade still waits while her Save isn't rolled"],
  "chain-begin": ["the Effect that \"Set it up\" makes"],
  "n899-not-one-step": ["the two Fire Lingerings don't both run"],
  "dsn-effects-wait": ["the Save card's sum reads Vulnerable", "the Save's total has the 2 Banes"],
};
// A test that only a real Foundry can answer (it checks nothing here) stands in the file's second group and must have its recipe in the live runner.
const LIVE = fs.readdirSync(`${ROOT}../live-tests`).filter(f => /^recipes-[a-f]\.mjs$/.test(f)).map(f => fs.readFileSync(`${ROOT}../live-tests/${f}`, "utf8")).join("\n");
const run = id => new Promise(ok => {
  if (!fs.existsSync(`${dir}${id}.mjs`)) return ok({ id, why: "no test file" });
  const p = spawn(process.execPath, [`${dir}${id}.mjs`]); let out = "";
  p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { out += d; });
  p.on("close", code => {
    const v = out.match(/^VERDICT (\S+)/m)?.[1], red = [...out.matchAll(/^FAIL (.*)$/gm)].map(m => m[1]), known = KNOWN[id] ?? [];
    const news = red.filter(l => !known.some(k => l.startsWith(k))), fixed = known.filter(k => !red.some(l => l.startsWith(k)));
    ok({ id, why: code !== 0 || !v ? `it threw: ${out.trim().split("\n").slice(-3).join(" | ").slice(0, 300)}` : v.startsWith("manual") && !LIVE.includes(`"${id}"`) ? "it checks nothing" : v.includes("stale") ? "its text is out of date"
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
console.log("open bugs:", Object.keys(KNOWN).join(", ") || "none");
if (bad.length) process.exit(1);
