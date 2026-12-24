// The exact core's checks: node book/ruler/check/check.mjs [--answers FILE]
// 1. the hand-worked values (goldens.json); 2. common sense; 3. the Python referee on a grid of cases. Any miss: a line and exit code 1.
// --answers: the referee's answers to the grid, already worked out (mutate.mjs passes them, so each broken copy is checked in a moment).
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { answer } from "../exact/cases.mjs";
import { dice } from "../exact/dist.mjs";
import { ticksRemoved } from "../../../foundry/twod12/module/roundrules.mjs";

const HERE = fileURLToPath(new URL("./", import.meta.url)), ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const at = process.argv.indexOf("--answers"), answersFile = at > 0 ? process.argv[at + 1] : "", quick = process.argv.includes("--first");
const bad = [];
const miss = line => { bad.push(line); if (quick) finish(); };
function finish(done = "") {
  if (bad.length) { console.log(`FAILED (${bad.length}):\n${bad.slice(0, 12).map(b => `  ${b}`).join("\n")}`); process.exit(1); }
  console.log(done);
}

/** Every number of `want` against `got`; the first difference past `tol`, or "". */
export function differs(got, want, tol, path = "") {
  if (typeof want === "number" || typeof got === "number") return Math.abs((got ?? 0) - (want ?? 0)) <= tol ? "" : `${path || "value"}: ${got}, wanted ${want}`;
  for (const k of new Set([...Object.keys(want ?? {}), ...Object.keys(got ?? {})])) { const d = differs(got?.[k], want?.[k], tol, path ? `${path}.${k}` : k); if (d) return d; }
  return "";
}

/* ---- 1. worked out by hand */
export const goldens = JSON.parse(fs.readFileSync(`${HERE}goldens.json`, "utf8")).goldens;
/** "(72*3 + 48*10)/144": plain arithmetic only. */
const value = s => { if (!/^[\d\s.()+\-*/]+$/.test(s)) throw new Error(`not arithmetic: ${s}`); return Function(`"use strict";return (${s})`)(); };
export const expected = e => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, Array.isArray(v) ? v.map(value) : value(v)]));
export function goldenMiss(g, got) {
  for (const [k, want] of Object.entries(expected(g.expect))) { const d = differs(got[k], want, 1e-5, k); if (d) return d; }
  return "";
}

/* ---- 2. common sense */
const stops = f => { try { f(); return false; } catch { return true; } };
function sense() {
  const V = d => [{ pool: "V", sub: "Sl", dice: d }], card = { t1: V("1d4!"), t2: V("7 + 1d4!"), t3: V("10 + 2d6!"), crit: V("1d10!") };
  const go = (roll, target = {}) => answer({ kind: "hit", roll: { kind: "odds", mod: 1, ...roll }, tiers: card, target }).mean;
  const sv = c => answer({ kind: "hit", roll: { kind: "save", mod: 1, save: 0, ...c }, tiers: { t1: V("3d6"), t2: V("2d6"), t3: V("1d6") } }).mean;
  const down = (name, list) => list.forEach((x, i) => { if (i && !(x < list[i - 1])) miss(`common sense: ${name}: ${list.map(n => n.toFixed(3)).join(" > ")}`); });
  down("a better Defense lowers the damage", [11, 12, 13, 14, 15].map(dc => go({ dc })));
  down("Boons raise it, Banes lower it, up to 4", [4, 3, 2, 1, 0, -1, -2, -3, -4].map(n => go({ dc: 13, boons: Math.max(0, n), banes: Math.max(0, -n) })));
  if (go({ dc: 13, boons: 5 }) !== go({ dc: 13, boons: 4 })) miss("common sense: a fifth Boon counts");
  down("Favored, normal, Doomed", [go({ dc: 13, favored: true }), go({ dc: 13 }), go({ dc: 13, doomed: true })]);
  if (go({ dc: 13, favored: true, doomed: true }) !== go({ dc: 13 })) miss("common sense: Favored and Doomed together aren't a normal roll");
  down("a better Save lowers the damage", [-1, 0, 1, 2, 3].map(save => sv({ save })));
  down("a lower Modifier lowers a Save card's damage", [4, 3, 2, 1, 0].map(mod => sv({ mod })));
  down("more Guard lowers the damage", [0, 2, 4, 6].map(guard => go({ dc: 13 }, { guard })));
  for (const expr of ["", "1d", "2 Bl", "1d6 less", "[W]", "1d6!!", "1dE", "2 * 3", "1.5", "1d1"]) if (!stops(() => dice(expr))) miss(`common sense: "${expr}" was read as a damage`);
  for (const c of [{ kind: "odds", dc: 13 }, { kind: "odds", mod: 1 }, { kind: "save", mod: 1 }, { kind: "save", save: 1 }, { kind: "odds", mod: 1.5, dc: 13 }]) if (!stops(() => answer(c))) miss(`common sense: a missing number was guessed: ${JSON.stringify(c)}`);
  // Chapter 14, Ticks: damage with no Tier removes 1; none when it dealt no damage, or when its Action already removed some
  const t = [ticksRemoved({ dealt: 3 }), ticksRemoved({ dealt: 0 }), ticksRemoved({}), ticksRemoved({ dealt: 3, ticked: true }), ticksRemoved({ dealt: 3, tier: 2, ticked: true })].join();
  if (t !== "1,0,0,0,0") miss(`common sense: ticks with no Tier: ${t}`);
}

/* ---- 3. the referee's grid */
export function grid() {
  const out = [], states = [{}, { favored: true }, { doomed: true }];
  for (let dc = 3; dc <= 34; dc++) for (const s of states) out.push({ kind: "odds", mod: 0, dc, ...s });
  for (const mod of [-1, 1, 3]) for (const [boons, banes] of [[1, 0], [0, 2], [3, 1], [6, 0], [0, 7], [2, 2]]) for (const s of [...states, { favored: true, doomed: true }]) out.push({ kind: "odds", mod, dc: 13, boons, banes, ...s });
  for (const mod of [0, 1, 2, 4]) for (const save of [-1, 0, 1, 3]) out.push({ kind: "save", mod, save });
  const mods = [{ boons: 2 }, { banes: 2 }, { boons: 1, banes: 3 }, { favored: true }, { doomed: true }, { banes: 6 }, { favored: true, doomed: true, banes: 1 }];
  for (const side of ["own", "against", "target"]) for (const m of mods) out.push({ kind: "save", mod: 1, save: 0, [side]: m });
  out.push({ kind: "save", mod: 2, save: 1, own: { doomed: true }, against: { favored: true } }, { kind: "save", mod: 2, save: 1, own: { banes: 1 }, target: { banes: 2 }, against: { boons: 1, banes: 3 } });
  for (const expr of ["3", "1d2", "1d4!", "1d6!", "1d8!", "1d10!", "1d12!", "2d6", "3 + 2d4!", "1d8! + 1d6 + 2", "2d6 - 1", "1d4 - 1", "4d6!"]) out.push({ kind: "dice", expr });
  const D = (pool, sub, d) => ({ pool, sub, dice: d });
  const cards = [
    [{ kind: "odds", mod: 1, dc: 13 }, { t1: [D("V", "Sl", "1d4!")], t2: [D("V", "Sl", "7 + 1d4!")], t3: [D("V", "Sl", "10 + 2d6!")], crit: [D("V", "Sl", "1d10!")] }],
    [{ kind: "odds", mod: 2, dc: 15, favored: true }, { t1: [], t2: [D("V", "Fi", "1 + 1d10!"), D("R", "Ho", "1d8")], t3: [D("V", "Fi", "3 + 1d10!"), D("R", "Fi", "2d4")], crit: [D("R", "Ho", "1d6!")] }],
    [{ kind: "odds", mod: 3, dc: 11, doomed: true, boons: 1 }, { t1: [D("R", "Ps", "2")], t2: [D("R", "Ps", "2d6!")], t3: [D("R", "Ps", "3d6!")] }],
    [{ kind: "odds", mod: 0, dc: 13 }, { t1: [D("V", "Sl", "0")], t2: [D("V", "Sl", "1d4 - 1")], t3: [D("V", "Sl", "2"), D("R", "Fi", "1d2")] }],
    [{ kind: "save", mod: 2, save: 0 }, { t1: [D("R", "Ho", "3d6")], t2: [D("R", "Ho", "2d6")], t3: [D("R", "Ho", "1d6")], crit: [D("R", "Ho", "9")] }],
    [{ kind: "save", mod: 1, save: 2, own: { doomed: true } }, { t1: [D("V", "Fi", "2d8!"), D("R", "Fi", "2")], t2: [D("V", "Fi", "1d8!")], t3: [] }]
  ];
  const targets = [{}, { guard: 5 }, { guard: 6, ignoreGuard: 4 }, { guard: 2, ignoreGuard: 9 }, { resist: { Sl: 2, Fi: 3, Ps: 1 } }, { weak: { Ho: 3, Sl: 1 } }, { immune: ["Fi", "Sl"] }, { half: true }, { less: 4 },
    { resist: { Fi: 2, Ho: 1, Sl: 1 }, half: true, less: 1, guard: 2 }, { weak: { Fi: 2, Ps: 3 }, immune: ["Ho"], half: true, guard: 3, ignoreGuard: 1 }];
  for (const [roll, tiers] of cards) for (const target of targets) out.push({ kind: "hit", roll, tiers, target });
  return out;
}
/** The referee's answers to some cases. */
export function referee(cases) {
  const r = spawnSync("python3", ["-I", `${HERE}referee.py`], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`the referee stopped: ${r.stderr || r.error}`);
  return JSON.parse(r.stdout);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const g of goldens) {
    let d = ""; try { d = goldenMiss(g, answer(g.case)); } catch (e) { d = e.message; }
    if (d) miss(`by hand: ${g.name}: ${d}`);
    if (!answersFile) for (const [file, line] of g.book) if (!fs.readFileSync(ROOT + file, "utf8").includes(line)) miss(`by hand: ${g.name}: ${file} no longer says "${line}"`);
  }
  try { sense(); } catch (e) { miss(`common sense: ${e.message}`); }
  const cases = grid();
  let wanted;
  if (answersFile) wanted = JSON.parse(fs.readFileSync(answersFile, "utf8"));
  else {
    wanted = referee(cases);
    const theirs = referee(goldens.map(g => g.case));
    goldens.forEach((g, i) => { const d = goldenMiss(g, theirs[i]); if (d) miss(`by hand, the referee: ${g.name}: ${d}`); });
  }
  if (wanted.length !== cases.length) miss(`the referee answered ${wanted.length} of ${cases.length} cases`);
  cases.forEach((c, i) => { let d = ""; try { d = differs(answer(c), wanted[i], 1e-5); } catch (e) { d = e.message; } if (d) miss(`the referee: ${JSON.stringify(c)}: ${d}`); });
  finish(`the exact core: ok (${goldens.length} values by hand, common sense, ${cases.length} cases against the referee)`);
}
