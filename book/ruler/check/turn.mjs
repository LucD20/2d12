// The checks on the turn and the verdicts: node book/ruler/check/turn.mjs [--first] [--answers FILE] [--save-answers FILE]
// 1. values worked out by hand (turn.json) and common sense; 2. the Python referee on made-up turns; 3. the verdicts against Lucas's decisions of 2026-12-18.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { answer } from "../exact/cases.mjs";
import { liveCards } from "../exact/foundry.mjs";
import { readNotes } from "../exact/report.mjs";
import { bestTurn, turnOf } from "../exact/turn.mjs";
import { blow, placed, plainPlays, plainTurns, readPrices, ridersIn, standardPlays, verdict, weaponWorth } from "../exact/verdict.mjs";

const HERE = fileURLToPath(new URL("./", import.meta.url)), arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ""; }, quick = process.argv.includes("--first"), bad = [];
const stop = () => { console.log(`FAILED (${bad.length}):\n${bad.slice(0, 25).map(b => `  ${b}`).join("\n")}`); process.exit(1); };
const miss = line => { bad.push(line); if (quick) stop(); }, near = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol;
const value = s => { if (!/^[\d\s.()+\-*/]+$/.test(s)) throw new Error(`not arithmetic: ${s}`); return Function(`"use strict";return (${s})`)(); };
const is = (what, got, want, tol) => { if (!(typeof got === "number" && near(got, want, tol))) miss(`${what}: ${got}, wanted ${want}`); };
const refused = (what, f) => { try { f(); } catch { return; } miss(`${what} went by with no error`); };
const file = JSON.parse(fs.readFileSync(`${HERE}turn.json`, "utf8"));
const live = liveCards(), src = { live, notes: readNotes(), prices: readPrices() }, card = n => live.cards.find(c => c.name === n && c.type === "action" && !c.npc);

/* ---- 1. by hand */
const D = (dice, sub = "Sl", pool = "V") => ({ pool, sub, dice }), odds = x => ({ kind: "odds", mod: 2, dc: 13, ...x });
for (const g of file.turns) {
  const p = plainPlays(live, src.notes, g.weapon ?? "Longsword"), by = { attack: p.attack, advance: p.advance, charge: p.charge };
  const r = turnOf({ ap: g.ap, plays: Object.values(by), script: g.script.map(n => Object.keys(by).indexOf(n)) });
  if (g.why ? r.why !== g.why : !r.legal || !near(r.mean, value(g.expect))) miss(`by hand: ${g.script.join(", ")} (${g.ap} AP): ${JSON.stringify(r)}, wanted ${g.why ?? value(g.expect)}`);
}
const T = file.plain, turns = Object.fromEntries(plainTurns(live, src.notes, "Longsword").map(t => [t.name, t]));
for (const [name, [full, less]] of Object.entries(T)) { is(`a Longsword, ${name}, 4 AP`, turns[name]?.full, full, 0.005); is(`a Longsword, ${name}, 3 AP`, turns[name]?.less, less, 0.005); }
if (plainTurns(live, src.notes, "Hunting Bow").some(t => /harg/.test(t.name))) miss("a bow Charges");
for (const [start, want] of [["any", 23.80], ["move", 20.30]]) is(`a Standard, ${start}`, bestTurn({ ap: 4, plays: standardPlays(), start }).mean, want, 0.005);
is("a creature with 1 AP that must move", bestTurn({ ap: 1, plays: standardPlays(), start: "move" }).mean, 0);
for (const [what, change] of [["an unknown Frequency", { frequency: "daily" }], ["an At-will Action of 0 AP", { ap: 0 }], ["half an AP", { ap: 1.5 }]]) refused(what, () => turnOf({ ap: 4, plays: [{ ...standardPlays()[0], ...change }], script: [0] }));
refused("a play that isn't there", () => turnOf({ ap: 4, plays: standardPlays(), script: [7] }));
refused("a roll of no known kind", () => turnOf({ ap: 4, plays: [{ ...standardPlays()[0], rolls: [{ roll: { kind: "guess" }, tiers: {} }] }], script: [0] }));
// riders and their worth: apart from the damage, by Tier, once for each creature hit
{
  const p = { ...standardPlays()[0], worth: 0.5, rolls: [{ roll: odds(), tiers: {}, times: 2, worth: { t1: 144, t2: 288, t3: 432, crit: 144, all: 1 } }] }, r = turnOf({ ap: 1, plays: [p], script: [0] });
  is("riders by Tier on two creatures", r.worth, 0.5 + 2 * (40 + 2 * 65.5 + 3 * 38.5 + 4 + 352 / 144 + 1)); is("riders in the damage", r.mean, 0);
  is("a Critical's extra roll", turnOf({ ap: 1, plays: [{ ...p, rolls: [{ roll: odds(), tiers: {}, onCrit: [{ roll: odds(), tiers: { t1: [D("6")], t2: [D("6")], t3: [D("6")] } }] }] }], script: [0] }).mean, 6 * (4 + 352 / 144) / 144);
}

/* ---- 2. the referee on made-up turns */
const card1 = { t1: [D("1d4!")], t2: [D("6 + 2d4!")], t3: [D("9 + 2d6!")], crit: [D("1d10!")] }, card2 = { t1: [D("2d6", "Fi", "R")], t2: [D("1d6", "Fi", "R")], t3: [] };
const PLAYS = [
  { name: "Sword", ap: 1, frequency: "at-will", traits: ["strike", "weapon", "melee"], rolls: [{ roll: odds(), tiers: card1 }] },
  { name: "Word", ap: 1, frequency: "at-will", traits: ["strike", "power"], rolls: [{ roll: odds({ dc: 12, boons: 1 }), tiers: { ...card2, t3: [D("3d6!")] } }], gives: { to: ["weapon"], boons: { t1: 0, t2: 1, t3: 2 } } },
  { name: "Feint", ap: 1, frequency: "round", traits: ["mind"], rolls: [{ roll: odds({ dc: 14 }), tiers: {} }], gives: { to: ["strike"], boons: { t1: 0, t2: 1, t3: 2 } } },
  { name: "Aim", ap: 0, frequency: "encounter", traits: ["focus"], rolls: [], gives: { to: ["strike"], boons: 1, lasts: true }, still: true },
  { name: "Rush", ap: 2, frequency: "round", traits: ["move", "strike"], moves: true, rolls: [{ roll: odds({ boons: 1 }), tiers: card1, linked: true, traits: ["strike", "weapon", "melee"] }] },
  { name: "Twice", ap: 3, frequency: "round", traits: ["melee"], rolls: [1, 2].map(() => ({ roll: odds(), tiers: card1, linked: true, traits: ["strike", "weapon", "melee"] })) },
  { name: "Burst", ap: 1, frequency: "at-will", traits: ["power", "save"], rolls: [{ roll: { kind: "save", mod: 2, save: 1 }, tiers: card2 }] },
  { name: "Step", ap: 1, frequency: "at-will", traits: ["move"], moves: true, rolls: [] },
  { name: "Punch", ap: 1, frequency: "turn", traits: ["strike", "weapon"], still: true, rolls: [{ roll: odds({ banes: 1 }), tiers: card1 }], gives: { to: ["strike"], boons: { t1: 1, t2: 2, t3: 2 } } },
  { name: "Rush", ap: 1, frequency: "round", traits: ["move"], moves: true, rolls: [], sure: [D("1d6")] },
  { name: "Cry", ap: 1, frequency: "at-will", traits: ["focus"], rolls: [], gives: { to: ["strike"], boons: 3 } },
  { name: "Flurry", ap: 2, frequency: "round", traits: ["strike", "weapon"], rolls: [{ roll: odds(), tiers: card1 }, { roll: odds({ doomed: true }), tiers: card1 }] },
  { name: "Threat", ap: 1, frequency: "round", traits: ["strike"], rolls: [] },
  { name: "Jab", ap: 1, frequency: "at-will", traits: ["strike", "weapon", "melee"], rolls: [{ roll: odds(), tiers: card1 }, { roll: odds(), tiers: card1, linked: true }] },
  { name: "Goad", ap: 1, frequency: "at-will", traits: ["mind"], rolls: [{ roll: odds(), tiers: card1, linked: true, traits: ["strike", "weapon"] }] }
];
function grid() {
  const out = []; let seed = 20261224; const roll = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
  for (let i = 0; i < PLAYS.length; i++) for (let j = 0; j < PLAYS.length; j++) for (const last of [0, 8]) out.push({ kind: "turn", ap: 7, plays: PLAYS, script: [i, j, last] });
  for (let i = 0; i < (quick ? 120 : 400); i++) out.push({ kind: "turn", ap: 3 + roll(4), plays: PLAYS, script: Array.from({ length: 3 + roll(4) }, () => roll(PLAYS.length)) });
  out.push({ kind: "turn", ap: 0, plays: PLAYS, script: [3] }, { kind: "turn", ap: 6, plays: PLAYS, script: [6, 6, 6, 6] });
  for (const set of [[0, 7], [0, 1, 2, 7], [0, 2, 3, 8], [0, 4, 5, 7], [1, 0, 6, 8], [0, 9, 4, 10], [0, 11, 10], [8, 5, 3]]) for (const ap of [0, 1, 3, 4]) for (const start of ["any", "move"]) out.push({ kind: "best", ap, plays: set.map(i => PLAYS[i]), start });
  return out;
}
const cases = grid(), saved = arg("--answers");
let wanted;
if (saved) wanted = JSON.parse(fs.readFileSync(saved, "utf8"));
else { const r = spawnSync("python3", ["-I", `${HERE}referee.py`], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`the referee stopped: ${r.stderr || r.error}`); wanted = JSON.parse(r.stdout); }
if (arg("--save-answers")) fs.writeFileSync(arg("--save-answers"), JSON.stringify(wanted));
if (wanted.length !== cases.length) miss(`the referee answered ${wanted.length} of ${cases.length}`);
let illegal = 0;
cases.forEach((c, i) => {
  const a = answer(c), w = wanted[i], what = `the referee: ${c.kind}, ${c.ap} AP, ${c.start ?? ""} ${(c.script ? c.script.map(k => PLAYS[k].name) : c.plays.map(p => p.name)).join(", ")}`;
  if (c.kind === "turn" && !!a.legal !== w.legal) return miss(`${what}: ${JSON.stringify(a)} here, ${JSON.stringify(w)} there`);
  if (c.kind === "turn" && !w.legal) { illegal++; if (a.why !== w.why) miss(`${what}: refused for "${a.why}" here, "${w.why}" there`); return; }
  if (!near(a.mean, w.mean) || (w.parts ?? []).some((x, k) => !near(x, a.parts[k]))) miss(`${what}: ${JSON.stringify(a)} here, ${JSON.stringify(w)} there`);
});

/* ---- 3. the verdicts */
let seen = 0;
for (const [name, g] of Object.entries(file.techniques)) {
  const c = card(name); if (!c) { miss(`${name} isn't a live card`); continue; }
  const v = verdict(c, src), r = v.rows[0];
  if (g.blow) { is(`${name}: off a Round Action`, v.blow.round, g.blow[0], 0.005); is(`${name}: off a Basic attack`, v.blow.basic, g.blow[1], 0.005); is(`${name}: over it`, v.blow.over * 100, g.over, 0.51); if (v.blow.verdict !== g.verdict) miss(`${name} is "${v.blow.verdict}"`); seen++; continue; }
  const h = r.creatures[1];
  is(`${name}: damage`, h.damage, g.damage, 0.0051); is(`${name}: riders`, h.riders + h.next, g.riders, 0.0151); is(`${name}: its Basic Attack`, r.baseUse, g.basic, 0.0051); is(`${name}: over it`, r.over * 100, g.over, 0.51);
  is(`${name}: a turn, on damage alone`, (h.turns[0].damage / h.turns[0].base - 1) * 100, g.dry, 0.51); if (r.overOn !== (r.ap > 1 ? "a turn" : "a use")) miss(`${name} is judged on ${r.overOn}`);
  if (r.verdict !== g.verdict) miss(`${name} is "${r.verdict}", wanted "${g.verdict}"`);
  g.turn.forEach((x, i) => { const t = h.turns[i]; if (x === null ? t && t.whole !== null : !t || t.whole === null || !near((t.whole / t.base - 1) * 100, x, 0.51)) miss(`${name}: a turn ${t?.name}: ${t && t.whole !== null ? (t.whole / t.base - 1) * 100 : "none"}, wanted ${x}`); });
  seen++;
}
const all = live.cards.filter(c => c.system.category === "Weapon Technique" && c.type === "action"); if (all.length !== seen) miss(`${all.length} Techniques in Foundry, ${seen} checked here`);
for (const [over, top, want] of [[0.0999, "", "under"], [0.1, "", "in"], [0.35, "", "in"], [0.3501, "", "over"], [0.3501, "x", "over (a circumstance)"]]) if (placed(over, src.prices.band, top) !== want) miss(`${over} is "${placed(over, src.prices.band, top)}", wanted "${want}"`);
for (const [what, text, want, opts] of file.riders) { const r = ridersIn(text, src.prices, opts); if (!near(r.worth, want[0]) || r.open.length !== want[1]) miss(`${what}: ${JSON.stringify(r)}, wanted ${want}`); }
for (const [name, n, at, want] of file.cards) { const r = verdict(card(name), src).rows[at], h = r.creatures[n]; if (!h || !near(h.damage, want[0], 0.0051) || !near(h.riders + h.next, want[1], 0.0051) || want[2] !== undefined && !near((h.turns[0].whole / h.turns[0].base - 1) * 100, want[2], 0.51)) miss(`${name} on ${n}: ${h && [h.damage, h.riders + h.next, h.turns[0] && (h.turns[0].whole / h.turns[0].base - 1) * 100]}, wanted ${want}`); }
for (const [name, words] of Object.entries(file.open)) { const v = verdict(card(name), src), said = v.rows.flatMap(r => [...r.riders.open, ...r.each.map(([w, x]) => `${w} ${x}`)]); for (const w of words) if (!said.some(s => s.includes(w))) miss(`${name} doesn't say "${w}" is not counted: ${said.join("; ")}`); if (!words.length && said.length) miss(`${name} says "${said.join("; ")}" is not counted`); }
for (const [b, want] of file.blows) is(`off a Round Action: ${JSON.stringify(b)}`, blow(b).round, value(want));
for (const mod of [1, 2]) for (const w of weaponWorth({ ...src, mod })) { const g = file.weapons[w.name]?.[mod]; if (!g) miss(`${w.name} has no worth in turn.json`); else is(`${w.name} at +${mod}`, w.total, g, 0.0151); }
for (const c of live.cards.filter(c => c.type === "action" && !c.npc)) { let v; try { v = verdict(c, src); } catch (e) { miss(e.message); continue; } for (const r of v.rows) for (const h of Object.values(r.creatures)) for (const t of h.turns) if (t.whole !== null && (t.whole < t.damage - 1e-6 && !r.riders.items.length || !Number.isFinite(t.whole))) miss(`${c.name}: a turn of ${t.whole}`); }
refused("a creature's card", () => verdict(live.cards.find(c => c.npc && c.type === "action"), src));
refused("a Feature", () => verdict(live.cards.find(c => c.type === "feature"), src));
refused("a weapon that isn't there", () => plainTurns(live, src.notes, "Spoon"));
if (bad.length) stop();
console.log(`the turn: ok (${file.turns.length} turns by hand; ${cases.length} against the referee, ${illegal} of them illegal; ${seen} Techniques, ${live.weapons.length} weapons)`);
