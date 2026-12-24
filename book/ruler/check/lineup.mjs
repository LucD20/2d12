// The checks on line-ups and logs: node book/ruler/check/lineup.mjs [--first] [--answers FILE] [--save-answers FILE]
// 1. fights small enough to work out by hand, and the plan's values (lineup.json); 2. the count and Initiative against the Python referee;
// 3. the book's twelve line-ups and their scores; 4. what is read from Lucas's logs.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { fightFacts, readFights, tierCount } from "../exact/facts.mjs";
import { count, goFirst, orders, zipper } from "../exact/lineup.mjs";
import { rollOdds } from "../exact/roll.mjs";
import { BOOK_LINEUPS, lineup, readLineup, sources, taken } from "../exact/say.mjs";
import { plainPlays } from "../exact/verdict.mjs";
import { encounterScore } from "../../../foundry/twod12/module/roundrules.mjs";

const HERE = fileURLToPath(new URL("./", import.meta.url)), arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ""; }, quick = process.argv.includes("--first"), bad = [];
const stop = () => { console.log(`FAILED (${bad.length}):\n${bad.slice(0, 25).map(b => `  ${b}`).join("\n")}`); process.exit(1); };
const miss = line => { bad.push(line); if (quick) stop(); }, near = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol;
const is = (what, got, want, tol) => { if (!(typeof got === "number" && near(got, want, tol))) miss(`${what}: ${got}, wanted ${want}`); };
const refused = (what, f) => { try { f(); } catch { return; } miss(`${what} went by with no error`); };
const file = JSON.parse(fs.readFileSync(`${HERE}lineup.json`, "utf8")), src = sources();

/* ---- 1. by hand. A sure Strike: 5 on every Tier; "half": nothing on Tier 1 (40 in 144 at +2 against 13) */
const roll = { kind: "odds", mod: 2, dc: 13 }, five = [{ pool: "V", sub: "Sl", dice: "5" }], sure = { roll, tiers: { t1: five, t2: five, t3: five } }, some = { roll, tiers: { t2: five, t3: five } };
const foe = x => ({ health: 5, damage: 10, turn: [sure], ...x });
{
  const one = count({ pcs: 1, first: 1, enemies: [foe()] }); is("dropped before it acts", one.damage, 0); is("and in round 1", one.rounds, 1);
  const two = count({ pcs: 1, first: 0, enemies: [foe({ once: 7 })] }); is("it acts, then drops", two.damage, 17); is("one turn", two.turns[0], 1);
  // the PC first, two enemies at places 1 and 2: one PC turn passes before both. The first is down; the second has place 1 or 2, and acts once either way
  const lost = count({ pcs: 1, first: 1, enemies: [foe(), foe()] }); is("the first of two never acts", lost.turns[0], 0); is("the second acts once", lost.turns[1], 1);
  // two PCs, first: PC, place 1, PC, place 2. Killed in rounds of 1 a PC turn: the second enemy acts only if it has place 1
  const half = count({ pcs: 2, first: 1, enemies: [foe(), foe({ once: 4 })] }); is("a dead creature's place is lost", half.turns[1], 0.5); is("its once", half.damage, 7);
  is("or its side sends the next one", count({ pcs: 2, first: 1, next: true, enemies: [foe(), foe()] }).turns[1], 1);
  // a miss 40 times in 144, the PC first: it acts after each miss: 1 / (1 - 40/144) - 1 times
  is("a Strike that can miss", count({ pcs: 1, first: 1, enemies: [foe({ turn: [some] })] }).turns[0], 144 / (144 - t1()) - 1); is("its rounds", count({ pcs: 1, first: 1, enemies: [foe({ turn: [some] })] }).rounds, 144 / (144 - t1()));
  is("a Strike that can miss, any turn", count({ pcs: 1, first: 1, enemies: [foe({ turn: [some] })] }).any[0], t1() / 144);
  is("a squad acts in one place", count({ pcs: 2, first: 1, enemies: [foe(), foe({ squad: "a" }), foe({ squad: "a" })] }).turns[2], 0.5 * 1 + 0.5 * (1 + 0));
  // the enemies first: place 1, PC, place 2, each round. The second drops on the PC's second turn: two turns from place 1, one from place 2
  is("nothing carries over", count({ pcs: 1, first: 0, enemies: [foe({ health: 1 }), foe({ health: 1 })] }).turns[1], 1.5);
  function t1() { return rollOdds(roll).t1 * 144; }
}
if (JSON.stringify(zipper(2, 3, false)) !== '[["e",0],["p",0],["e",1],["p",1],["e",2]]') miss("the zipper's places");
if (orders(["a", "b", "b"]).length !== 3 || orders(["a", "a"]).length !== 1) miss("the orders that differ");
for (const [k, want] of Object.entries(file.first)) is(`PCs first against ${k}`, goFirst({ pcs: [1, 1, 1, 1], enemies: Array(Number(k)).fill(1) }), want, 0.0006);
is("the higher Modifier wins a tie", goFirst({ pcs: [3], enemies: [1] }) + goFirst({ pcs: [1], enemies: [3] }), 1);
refused("no PC", () => count({ pcs: 0, enemies: [foe()] })); refused("no enemy", () => count({ pcs: 4, enemies: [] })); refused("an enemy that can't drop", () => count({ pcs: 4, enemies: [foe({ turn: [{ roll, tiers: {} }] })] }));
refused("an enemy with no Health", () => count({ pcs: 4, enemies: [foe({ health: 0 })] })); refused("lists of other lengths", () => count({ pcs: 4, enemies: [foe(), foe({ turn: [sure, sure] })] })); refused("nobody rolls", () => goFirst({ pcs: [], enemies: [1] }));
const sword = w => { const a = plainPlays(src.live, src.notes, w).attack.rolls[0], tiers = { t1: a.tiers.t1, t2: a.tiers.t2, t3: a.tiers.t3, crit: a.tiers.crit }; return [a.roll, { ...a.roll, doomed: true }, { ...a.roll, doomed: true }].map(r => ({ roll: r, tiers })); };
for (const [w, want] of Object.entries(file.standards)) is(`three Standards at 17, ${w}`, count({ pcs: 4, enemies: Array(3).fill({ health: 50, damage: 17, turn: sword(w) }) }).damage / 1.82, want, 0.06);
const LS = sword("Longsword"), goblins = Array.from({ length: 8 }, (_, i) => ({ ticks: 3, damage: 7, squad: `s${i >> 1}`, turn: LS })); is("eight Minions", count({ pcs: 4, enemies: goblins }).damage / 1.82, file.minions, 0.06);

/* ---- 2. the referee */
const S = (h, d, x) => ({ health: h, damage: d, turn: LS, ...x }), M = (q, x) => ({ ticks: 3, damage: 7, ...(q ? { squad: q } : {}), turn: LS, ...x }), bow = sword("Hunting Bow"), cases = [];
const LINES = [[S(50, 17), S(50, 17), S(50, 17)], [S(24, 8), S(50, 17, { once: 5 })], [S(99, 17, { once: 20 }), S(24, 8)], [M("a"), M("a"), S(50, 17, { turn: bow })], [M("a"), M("a"), M("b"), S(24, 8), S(99, 20, { once: 17 })], [M(), M(), S(50, 17)], [S(19, 9, { turn: bow }), M("a"), M("a", { once: 3 })], [S(10, 4)], goblins.slice(0, 5)];
for (const enemies of LINES) for (const next of [false, true]) for (const [pcs, first] of quick ? [[4, 0.5]] : [[4, 0.5], [3, 1], [6, 0.2]]) if (!next || enemies.length < 5 || pcs === 4) cases.push({ kind: "lineup", pcs, first, next, enemies });
for (const [pcs, enemies] of [[[1, 1, 1, 1], [1]], [[1, 1, 1, 1], [1, 1, 1, 1]], [[2, 0, 1, -1], [1, 1, 0]], [[0], [2, 2]], [[3, 1, 1], [3]], [[1, 1, 2, 0, 0, 1], [1, -1, 1, 1, 2]]]) cases.push({ kind: "first", pcs, enemies });
const saved = arg("--answers"); let said;
if (saved) said = JSON.parse(fs.readFileSync(saved, "utf8"));
else { const r = spawnSync("python3", ["-I", `${HERE}referee.py`], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`the referee stopped: ${r.stderr || r.error}`); said = JSON.parse(r.stdout); }
if (arg("--save-answers")) fs.writeFileSync(arg("--save-answers"), JSON.stringify(said));
if (said.length !== cases.length) miss(`the referee answered ${said.length} of ${cases.length}`);
cases.forEach((c, i) => {
  const w = said[i], what = `the referee: ${c.kind}, ${JSON.stringify(c.kind === "first" ? c : { pcs: c.pcs, first: c.first, next: c.next, enemies: c.enemies.map(e => e.ticks ? `m${e.squad ?? ""}` : e.health) })}`;
  if (c.kind === "first") { is(what, goFirst(c), w.pcs); return; }
  const r = count(c); is(`${what}: damage`, r.damage, w.damage); r.turns.forEach((x, k) => { is(`${what}: turns ${k}`, x, w.turns[k]); is(`${what}: any ${k}`, r.any[k], w.any[k]); });
});

/* ---- 3. the line-ups */
const sheets = new Map();
for (const [text, score] of BOOK_LINEUPS) { const l = lineup(readLineup(text, src.live), src, { sheets }), s = encounterScore(l.map(e => ({ cv: e.cv, minion: e.minion })), 4); if (s.score !== score) miss(`${text}: the score is ${s.score}, the book says ${score}`); }
for (const [n, score] of [[8, 12], [12, 20]]) is(`${n} Minions: the score`, encounterScore(lineup(Array(n).fill("minion"), src, { sheets }).map(e => ({ cv: e.cv, minion: e.minion })), 4).score, score);
for (const [text, [small, big]] of Object.entries(file.lineups)) { const t = taken(lineup(readLineup(text, src.live), src, { sheets })); is(`${text}, smallest first`, t.small, small, 0.0051); is(`${text}, biggest first`, t.big, big, 0.0051); if (/^1 .*grunt/.test(text) && quick) continue; const mid = t.mean(); if (mid < Math.min(t.small, t.big) - 1e-9 || mid > Math.max(t.small, t.big) + 1e-9) miss(`${text}: the mean of every order is outside the two`); }
{
  const l = lineup(["elite", "minion", "minion", "minion"], src, { sheets }), [e, a, b, c] = l; is("an Elite's turn", e.damage, 20.30, 0.005); is("its Encounter Action, a turn more", e.once, 20.30, 0.005); if (a.squad !== b.squad || b.squad === c.squad || e.squad) miss("squads of 2");
  is("on two creatures", lineup(["standard"], src, { sheets, targets: 2 })[0].damage, 26.29, 0.005); is("a Standard has no Encounter Action", lineup(["standard"], src, { sheets })[0].once, 0); is("the Ogre's, net, on two", lineup(["Ogre Chieftain"], src, { sheets, targets: 2 })[0].once, 14.04, 0.005);
  is("the Ogre's Defense", lineup(["Ogre Chieftain"], src, { sheets })[0].turn[0].roll.dc, 14); is("a Wolf's Instinct", lineup(["Wolf"], src, { sheets })[0].initiative, 2); is("a rank's", lineup(["standard"], src, { sheets })[0].initiative, 1);
  is("a squad rolls once", taken(lineup(Array(8).fill("minion"), src, { sheets })).first, file.first["4"], 0.0006); is("five PCs", taken(lineup(["standard"], src, { sheets }), { pcs: 5, first: 1 }).small, count({ pcs: 5, first: 1, enemies: lineup(["standard"], src, { sheets }) }).damage / 227.5);
}
if (readLineup("2 wolves".replace("ves", "f"), src.live).length !== 2 || readLineup("3 Standards, ash priest", src.live).join() !== "standard,standard,standard,Ash Priest") miss("a line-up's names");
refused("a creature that isn't there", () => readLineup("2 spoon", src.live)); refused("thirteen creatures", () => readLineup("13 minion", src.live)); refused("no line-up", () => readLineup(" , ", src.live));

/* ---- 4. the logs */
const fights = readFights().map(f => fightFacts(f, src.live)); if (fights.length !== 10) miss(`${fights.length} fights count`);
for (const [name, [share, own]] of Object.entries(file.logs)) { const f = fights.find(x => x.name === name); is(`${name}: taken`, f?.a.party.takenPct, share, 0.51); is(`${name}: on the enemies' own turns`, f?.turns.filter(t => t.side === "npc").reduce((s, t) => s + t.damage, 0), own); }
for (const f of fights) { if (f.pcs !== 4 || f.pool < 150 || !f.rolls.length) miss(`${f.name}: ${f.pcs} PCs, ${f.pool} Health, ${f.rolls.length} rolls`); if (f.turns.some(t => t.move > t.ap || t.ap > 5)) miss(`${f.name}: a turn that moves on more AP than it spent`); if (f.areas.some(a => a.foes > a.reach || !a.foes)) miss(`${f.name}: an Action on more creatures than it reaches`); }
{ const t = tierCount([{ tier: 1, odds: { t1: 0.5, t2: 0.25, t3: 0.25 } }, { tier: 3, odds: { t1: 0.5, t2: 0.5, t3: 0 } }]); if (String(t.seen) !== "1,0,1" || String(t.due) !== "1,0.75,0.25" || !near(t.off[0], 0) || !near(t.off[1], -0.75 / Math.sqrt(0.4375))) miss("Tiers seen and expected"); }
{ // a made-up fight: one turn of an ogre that moves on 1 AP, strikes for 7 and 5 (one line taken off by hand), and a Reaction on another's turn
  const who = (id, name) => ({ id, name }), o = who("o", "Ogre"), p = who("p", "Pia"), L = (k, w, d, own = o, t = 0) => ({ r: 1, t, own, k, who: w, d });
  const enc = { label: "x", rounds: 1, creatures: [{ id: "o", name: "Ogre", side: "npc", maxHp: 99 }, { id: "p", name: "Pia", side: "pc", maxHp: 40 }], log: [L("move", o, { ap: 1, n: 3 }), L("act", o, { name: "Hit", ap: 1, tg: [{ id: "p", tier: 2 }], roll: { mod: 2, dc: 13, boons: 0, banes: 1, state: "Doomed" } }), L("dmg", p, { n: 7, raw: 7, v: 7, r: 0, origin: o }), { ...L("dmg", p, { n: 5, raw: 5, v: 5, r: 0, origin: o }), off: true }, L("turn", o, { apSpent: 4 }), L("dmg", p, { n: 9, raw: 9, v: 9, r: 0, origin: o }, p, 1), L("turn", p, { apSpent: 3 }, p, 1)] };
  const f = fightFacts({ name: "made up", enc }, src.live); if (JSON.stringify(f.turns.map(t => [t.who, t.ap, t.move, t.damage])) !== '[["Ogre",4,1,7],["Pia",3,0,0]]') miss(`the made-up fight: ${JSON.stringify(f.turns)}`);
  is("its roll", f.rolls[0].odds.t2, rollOdds({ mod: 2, dc: 13, banes: 1, doomed: true }).t2); if (JSON.stringify(f.areas) !== "[]" || f.pool !== 40 || f.enemies.join() !== "Ogre") miss("the made-up fight's sides");
  // a PC's Area on two foes and a friend; a card for one creature, and one nobody knows, are no Area
  const act = (w, name, ap, ...ids) => L("act", w, { name, ap, tg: ids.map(id => ({ id, tier: 2 })) }), two = { ...enc, creatures: [...enc.creatures, { id: "q", name: "Ogre", side: "npc", maxHp: 99 }, { id: "z", name: "Zed", side: "pc", maxHp: 40 }], log: [...enc.log, act(p, "Fault Line", 3, "o", "q", "z"), act(o, "Great Sweep", 2, "p", "z"), act(o, "Fault Line", 3, "p"), act(p, "Nobody's Card", 1, "o")] };
  const g = fightFacts({ name: "two", enc: two }, src.live); if (g.areas.map(a => [a.side, a.card, a.reach, a.foes].join()).join(" | ") !== "pc,Fault Line,Infinity,2 | npc,Great Sweep,2,2") miss(`the made-up Areas: ${JSON.stringify(g.areas)}`); if (g.pool !== 80 || g.enemies.length !== 2) miss("the second made-up fight's sides");
  if (f.rolls.length !== 1 || f.rolls[0].side !== "npc" || f.rounds !== 1) miss("the made-up fight's roll");
}
if (bad.length) stop();
console.log(`line-ups and logs: ok (${cases.length} against the referee; ${BOOK_LINEUPS.length} scores; ${fights.length} fights, ${fights.reduce((s, f) => s + f.rolls.length, 0)} rolls)`);
