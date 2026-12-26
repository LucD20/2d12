// The checks on creatures and Conditions: node book/ruler/check/creature.mjs [--first] [--answers FILE] [--save-answers FILE]
// 1. values by hand (creature.json); 2. how long things last, against the Python referee; 3. each Condition's price put together again here,
// from turns the referee worked out; 4. every creature's turns and Encounter Action against the referee.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { answer } from "../exact/cases.mjs";
import { FIGHTS, NOT_PRICED, actsShare, exchange, helps, modelled, oneBoon, sides, worthOf } from "../exact/conditions.mjs";
import { creature, creatures } from "../exact/creature.mjs";
import { dice, mean } from "../exact/dist.mjs";
import { drop } from "../exact/drop.mjs";
import { liveCards } from "../exact/foundry.mjs";
import { readNotes } from "../exact/report.mjs";
import { plainPlays, readPrices, verdict } from "../exact/verdict.mjs";

const HERE = fileURLToPath(new URL("./", import.meta.url)), arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ""; }, quick = process.argv.includes("--first"), bad = [];
const stop = () => { console.log(`FAILED (${bad.length}):\n${bad.slice(0, 25).map(b => `  ${b}`).join("\n")}`); process.exit(1); };
const miss = line => { bad.push(line); if (quick) stop(); }, near = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol;
const is = (what, got, want, tol) => { if (!(typeof got === "number" && near(got, want, tol))) miss(`${what}: ${got}, wanted ${want}`); };
const refused = (what, f) => { try { f(); } catch { return; } miss(`${what} went by with no error`); };
const file = JSON.parse(fs.readFileSync(`${HERE}creature.json`, "utf8")), live = liveCards(), src = { live, notes: readNotes(), prices: readPrices() }, side = sides(live, src.notes);

/* every question to the referee, asked once at the end of the list */
const pick = (o, ...ks) => Object.fromEntries(ks.filter(k => o[k] !== undefined && o[k] !== null).map(k => [k, o[k]]));
const bareRoll = r => ({ ...pick(r, "roll", "linked", r.linked ? "traits" : "", r.onCrit?.length ? "onCrit" : ""), tiers: pick(r.tiers, "t1", "t2", "t3", "crit") });
const plain = c => ({ ...c, ...(c.turn && { turn: c.turn.map(bareRoll) }), ...(c.plays && { plays: c.plays.map(p => ({ ...pick(p, "name", "ap", "frequency", "traits", "moves", "still", "gives", "sure"), rolls: p.rolls.flatMap(r => Array(r.times ?? 1).fill(bareRoll(r))) })) }) });
const asked = [], keys = new Map(), ask = full => { const c = plain(full), k = JSON.stringify(c); if (!keys.has(k)) { keys.set(k, asked.length); asked.push(c); } return keys.get(k); };
const changed = (plays, x, only) => plays.map(p => ({ ...p, rolls: p.rolls.map(r => (only && !(r.traits ?? p.traits).includes(only) ? r : { ...r, roll: { ...r.roll, ...x, boons: (r.roll.boons ?? 0) + (x.boons ?? 0), banes: (r.roll.banes ?? 0) + (x.banes ?? 0) } })) }));
const best = (t, ap, plays = t.plays) => ask({ kind: "best", ap, plays, start: t.start });
const one = plainPlays(live, src.notes, "Longsword").attack.rolls[0], again = { roll: { ...one.roll, doomed: true }, tiers: one.tiers }, sword = [{ roll: one.roll, tiers: one.tiers }, again, again];

const lasts = [];
for (const health of [1, 5, 19, 24, 50, 99]) for (const n of [1, 3]) lasts.push({ kind: "drop", health, turn: sword.slice(0, n) });
for (const ticks of [1, 2, 3, 5]) for (const n of [1, 3]) lasts.push({ kind: "drop", ticks, turn: sword.slice(0, n) });
const burst = { roll: { kind: "save", mod: 2, save: 1 }, tiers: { t1: [{ pool: "R", sub: "Fi", dice: "2d6" }], t2: [{ pool: "R", sub: "Fi", dice: "1d6" }], t3: [] } };
for (const of of [{ health: 30 }, { ticks: 3 }]) lasts.push({ kind: "drop", ...of, turn: [burst, sword[0]] });
for (const d of ["1d10", "1d4", "3"]) for (const save of [0, 1, 3]) for (const turns of [1, 2, 3]) for (const tries of [0, 1, 2, 3, 4]) lasts.push({ kind: "linger", dice: d, save, dc: 13, turns, tries });
lasts.push({ kind: "linger", dice: "1d10", save: 1, dc: 15, turns: 3, tries: 2 });
for (const mod of [0, 1, 2]) for (const dc of [12, 13, 15]) for (const ap of [1, 3, 4]) lasts.push({ kind: "free", mod, dc, ap });
const lastsAt = lasts.map(ask);

const AT = Object.fromEntries(["pc", "npc"].map(k => [k, side[k].turns.map(t => ({ move: t.start === "move", ap: [0, 1, 2, 3, 4].map(n => best(t, n)), bane: best(t, 4, changed(t.plays, { banes: 1 })), banes2: best(t, 4, changed(t.plays, { banes: 2 })), doomed: best(t, 4, changed(t.plays, { doomed: true })),
  boon: best(t, 4, changed(t.plays, { boons: 1 })), boons2: best(t, 4, changed(t.plays, { boons: 2 })), boons3: best(t, 4, changed(t.plays, { boons: 3 })), favored: best(t, 4, changed(t.plays, { favored: true })), noRound: best(t, 4, t.plays.filter(p => p.frequency !== "round")) }))]));
const FREE = ask({ kind: "free", mod: 1, dc: 13, ap: 4 }), LING = Object.fromEntries(["1d10", "1d4", "3"].map(d => [d, FIGHTS.map(f => [0, 1, 2, 3, 4].map(tries => ask({ kind: "linger", dice: d, save: 1, dc: 13, turns: f.left, tries })))]));
const names = creatures(live), sheets = names.map(n => creature(n, src)), SETS = sheets.map(c => c.turns.map(t => ({ t, whole: ask({ kind: "best", ap: c.ap, plays: c.sets[t.n].plays, start: t.where === "standing" ? "any" : "move" }), less: ask({ kind: "best", ap: c.ap - 1, plays: c.sets[t.n].plays, start: t.where === "standing" ? "any" : "move" }), once: c.once.filter(o => o.n === t.n && o.where === t.where).map(o => [o, ask({ kind: "best", ap: c.ap, plays: [...c.sets[t.n].plays, c.sets[t.n].once.find(p => p.name === o.name)], start: t.where === "standing" ? "any" : "move" })]) })));

const saved = arg("--answers"); let said;
if (saved) said = JSON.parse(fs.readFileSync(saved, "utf8"));
else { const r = spawnSync("python3", ["-I", `${HERE}referee.py`], { input: JSON.stringify(asked), encoding: "utf8", maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`the referee stopped: ${r.stderr || r.error}`); said = JSON.parse(r.stdout); }
if (arg("--save-answers")) fs.writeFileSync(arg("--save-answers"), JSON.stringify(said));
if (said.length !== asked.length) miss(`the referee answered ${said.length} of ${asked.length}`);
const m = i => said[i].mean;

/* ---- 1. by hand */
for (const g of file.drops) is(g.what, drop({ ...g, turn: sword }).hits, g.hits, g.tol);
for (const g of file.sure) { const d = [{ pool: "V", sub: "Sl", dice: String(g.each) }], r = drop({ health: g.health, turn: Array(g.rolls).fill({ roll: { kind: "odds", mod: 2, dc: 13 }, tiers: { t1: d, t2: d, t3: d } }) }); is(g.what, r.hits, g.hits); is(`${g.what}: turns`, r.turns, g.turns); is(`${g.what}: down by then`, r.by[g.turns - 1], 1); }
refused("a Strike that never drops it", () => drop({ health: 5, turn: [{ roll: one.roll, tiers: {} }] }));
refused("no Health", () => drop({ turn: sword }));
refused("no Strike", () => drop({ health: 5, turn: [] }));
for (const k of ["pc", "npc"]) for (const [i, t] of side[k].turns.entries()) is(`1 AP less, ${side[k].name}, ${t.name}`, m(AT[k][i].ap[4]) - m(AT[k][i].ap[3]), file.lostAP[side[k].name][t.name], 0.0051);
if (side.pc.turns.length !== 4 || side.npc.turns.length !== 2) miss("a side lost one of its turns");
if (sides(live, src.notes, { weapon: "Hunting Bow" }).pc.turns.some(t => /harg/.test(t.name))) miss("a bow Charges");
for (const [name, rows] of Object.entries(file.round)) rows.forEach(([t2, t3], i) => { const p = creature(name, src).sets[i + 1].plays.find(x => x.name === "Round Action").rolls[0]; for (const [t, want] of [["t2", t2], ["t3", t3]]) is(`${name}: a Round Action on ${i + 1}, ${t}`, p.tiers[t].reduce((s, d) => s + mean(dice(d.dice)), 0), Number(want)); is(`${name}: how many it strikes`, p.times, i + 1); });
for (const [name, [cv, ap, health, ticks]] of Object.entries(file.ranks)) { const c = creature(name, src); for (const [w, g, x] of [["CV", c.cv, cv], ["AP", c.ap, ap], ["Health", c.health, health], ["ticks", c.ticks, ticks]]) is(`${name}: ${w}`, g, x); }
refused("a creature that isn't there", () => creature("Spoon", src));
refused("an object's sheet", () => creature("Ice Pillar", src));

/* ---- 2. how long things last */
const same = (what, a, w) => { for (const [k, v] of Object.entries(w)) for (const [i, x] of [v].flat().entries()) if (!near([a[k]].flat()[i], x)) miss(`${what}: ${k} ${JSON.stringify(a[k])} here, ${JSON.stringify(v)} there`); };
lasts.forEach((c, i) => same(`the referee: ${JSON.stringify({ ...c, turn: c.turn?.length })}`, answer(c), said[lastsAt[i]]));

/* ---- 3. the Conditions, put together again */
const PC = AT.pc.map(t => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Array.isArray(v) ? v.map(m) : typeof v === "number" ? m(v) : v]))), NPC = AT.npc.map(t => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Array.isArray(v) ? v.map(m) : typeof v === "number" ? m(v) : v])));
const f = said[FREE], less = k => t => t.ap[4] - t.ap[4 - k], than = k => t => t.ap[4] - t[k];
const held = t => (t.move ? (t.ap[4] - f.free[0] * t.ap[3] - f.free[1] * t.ap[2] - f.free[2] * t.ap[1] - f.free[3] * t.ap[0]) / (1 - f.never) : 0);
const TAKEN = { vulnerable: "boon", grabbed: "boon", prone: "boon", "half-blinded": "boon", blinded: "favored", imperiled: "boons3" };
const LOST = { dazed: less(1), pressed: than("bane"), daunted: than("bane"), provoked: than("bane"), exhausted: than("bane"), blinded: than("doomed"), deafened: than("bane"), "half-blinded": than("bane"), imperiled: than("doomed"), vulnerable: () => 0, immobilized: held, grabbed: held, prone: t => (t.move ? less(1)(t) : Math.min(less(1)(t), than("bane")(t))), "staggered (round)": than("noRound") };
const acts = 50 / (4 * PC[0].ap[4]) / 2;
is("how often a creature under fire acts", actsShare(side), acts);
{   // a sure 1 a Strike: 3 a turn, 12 a round, so Health 50 lasts 50 / 12 rounds and only half a turn of them is lost
  const sure = [{ pool: "V", sub: "Sl", dice: "1" }], poke = { name: "Poke", ap: 1, frequency: "at-will", traits: ["strike"], rolls: [{ roll: { kind: "odds", mod: 2, dc: 13 }, tiers: { t1: sure, t2: sure, t3: sure } }] };
  is("a creature that lasts four rounds acts", actsShare({ pc: { turns: [{ plays: [poke], start: "any" }] } }), 1 - 12 / 100);
  // a rider on every Tier of a roll against two creatures: a use of 10 over a Basic Attack of 8, its Vulnerable 1 decided at 3
  const roll = { roll: { kind: "odds", mod: 2, dc: 13 }, times: 2 }, row = { baseUse: 8, creatures: { 1: { use: 5 }, 2: { use: 10 }, 3: { use: 15 } }, plays: { rolls: [roll] }, riders: { items: [{ at: "all", name: "V", worth: 3, is: { key: "vulnerable", n: 1, dice: "" } }, { at: "t2", name: "P", worth: 1, is: { key: "pushed", n: 1, dice: "" } }] } };
  const gain = PC[0].boon - PC[0].ap[4], r = modelled(side, row); is("two creatures' riders, least", r.low, (10 + 2 * (gain - 3)) / 8 - 1); is("two creatures' riders, most", r.high, (10 + 2 * (4 * gain - 3)) / 8 - 1); if (String(r.kept) !== "P") miss("a rider with no model price isn't named");
}
is("a Lingering's DC when none is written", answer({ kind: "free", mod: 1, ap: 4 }).never, f.never);
is("the fight when none is named", worthOf(side, "pressed").pc.high, worthOf(side, "pressed", { fight: FIGHTS[1] }).pc.high);
is("Dazed 6 is a whole turn", worthOf(side, "dazed", { n: 6 }).pc.high, Math.max(...PC.map(t => t.ap[4])) * exchange(side, FIGHTS[1]));
is("Exhausted 2 takes 8 Resolve", worthOf(side, "exhausted", { n: 2 }).pc.low, Math.min(...PC.map(t => t.ap[4] - t.banes2)) * 2 * exchange(side, FIGHTS[1]) + 8);
FIGHTS.forEach((fight, w) => {
  const alive = [1.5, 2, 2.5][w], E = alive * NPC[1].ap[4] / (4 * PC[0].ap[4]);
  if (fight.standards !== w + 2) miss(`${fight.name}: ${fight.standards} Standards`); is(`${fight.name}: the exchange`, exchange(side, fight), E);
  const price = (key, x, pcLost, npcLost, taken) => {
    const r = worthOf(side, key, { ...x, fight }), long = key === "exhausted" ? w + 1 : 1, sure = key === "exhausted" ? 4 : 0, p = PC.map(t => pcLost(t) * E * long), c = NPC.map(t => npcLost(t) / E * long), gain = k => (taken ? k[0][taken] - k[0].ap[4] : 0), least = l => (["provoked", "deafened"].includes(key) ? 0 : Math.min(...l));
    is(`${fight.name}: ${key} ${x.n ?? 1} on a PC, least`, r.pc.low, least(p) + gain(NPC) * alive / 4 + sure); is(`${fight.name}: ${key} ${x.n ?? 1} on a PC, most`, r.pc.high, Math.max(...p) + gain(NPC) * alive + sure);
    is(`${fight.name}: ${key} ${x.n ?? 1} on a creature, least`, r.npc.low, least(c) * acts + gain(PC) + sure); is(`${fight.name}: ${key} ${x.n ?? 1} on a creature, most`, r.npc.high, Math.max(...c) + gain(PC) * 4 + sure);
  };
  for (const [key, lost] of Object.entries(LOST)) price(key, {}, lost, lost, TAKEN[key]);
  for (const key of ["dazed", "slowed"]) price(key, { n: 2 }, less(2), less(2));
  price("pressed", { n: 2 }, than("banes2"), than("banes2")); price("pressed", { n: 5 }, than("banes2"), than("banes2")); price("vulnerable", { n: 2 }, () => 0, () => 0, "boons2");
  for (const d of ["1d10", "1d4", "3"]) for (const [on, turns, swap, share] of [["pc", PC, E, 1], ["npc", NPC, 1 / E, acts]]) {
    const cost = turns.map(t => Math.min(...LING[d][w].map((i, tries) => { const spent = [0, 1, 2, 3].slice(0, tries).reduce((s, k) => s + f.free[k] * less(k + 1)(t), 0) + (1 - f.free.slice(0, tries).reduce((s, p) => s + p, 0)) * less(tries)(t), each = [0, 1, 2, 3].slice(0, tries).reduce((s, k) => s + f.free[k] * (k + 1), 0) + (1 - f.free.slice(0, tries).reduce((s, p) => s + p, 0)) * tries; return said[i].damage + (tries ? swap * spent * said[i].tries / each : 0); })));
    const r = worthOf(side, "lingering", { dice: d, fight })[on]; is(`${fight.name}: Lingering ${d} on ${on}, least`, r.low, Math.min(...cost) * share); is(`${fight.name}: Lingering ${d} on ${on}, most`, r.high, Math.max(...cost));
  }
});
for (const key of [...Object.keys(NOT_PRICED), "spoon"]) if (worthOf(side, key) !== null) miss(`${key} has a price`);
for (const [name, up, down] of oneBoon(side)) if (name === "a Basic Attack") { is("a Boon on a Basic Attack", up, 0.91, 0.005); is("Doomed on a Basic Attack", down, 4.19, 0.005); }
for (const [name, x] of helps(side, "quickened")) is(`Quickened, ${name}`, x, 0);
helps(side, "boon").forEach(([name, x], i) => is(`a Boon, ${name}`, x, PC[i].boon - PC[i].ap[4]));
for (const [name, [low, high]] of Object.entries(file.over)) { const c = live.cards.find(x => x.name === name && !x.npc && x.type === "action"), r = modelled(side, verdict(c, src).rows[0]); is(`${name}: at the least prices`, r.low * 100, low, 0.51); is(`${name}: at the most`, r.high * 100, high, 0.51); }

/* ---- 4. the creatures */
sheets.forEach((c, i) => {
  if (c.turns.length !== 6 || c.falls.length !== 2) miss(`${c.name}: a sheet with ${c.turns.length} turns`);
  for (const { t, whole, less: fewer, once } of SETS[i]) {
    const what = `${c.name}, ${t.where}, ${t.n}`; is(`${what}: its turn`, t.damage, m(whole)); is(`${what}: its last AP`, t.ap, m(whole) - m(fewer)); if (t.whole < t.damage - 1e-9) miss(`${what}: riders make it worse`);
    for (const [o, x] of once) if (o.net > 0) is(`${what}: ${o.name}, net`, o.net, m(x) - m(whole)); else if (m(x) > m(whole) + 1e-9) miss(`${what}: ${o.name} is worth using, and isn't net`);
  }
  if (!c.ticks) c.falls.forEach(x => { if (!(x.hits > c.health / 20 && x.turns >= 1 && x.turns <= x.hits)) miss(`${c.name}: falls in ${x.hits} Strikes, ${x.turns} turns`); });
});
for (const [name, [action, ...nets]] of Object.entries(file.once)) { const o = sheets[names.indexOf(name)].once.filter(x => x.name === action && x.where === "standing"); nets.forEach((n, k) => is(`${name}: ${action} on ${k + 1}, net`, o[k]?.net, n, 0.0051)); }
for (const [name, n] of Object.entries(file.falls)) is(`${name}: Strikes to drop it`, creature(name, src).falls[0].hits, n, 0.005);
for (const [name, list] of Object.entries(file.reactions)) { const r = sheets[names.indexOf(name)].reactions; if (r.length !== list.length) miss(`${name} has ${r.length} Reactions`); list.forEach(([action, each], i) => { if (r[i]?.name !== action || (each === null ? r[i].each !== null : !near(r[i].each, Number(each), 0.0051))) miss(`${name}: ${action}: ${JSON.stringify(r[i])}`); }); }
if (bad.length) stop();
console.log(`creatures and Conditions: ok (${lasts.length} fights, Lingerings and Break Frees and ${asked.length - lasts.length} turns against the referee; ${Object.keys(LOST).length + 1} Conditions in ${FIGHTS.length} fights; ${sheets.length} creatures)`);
