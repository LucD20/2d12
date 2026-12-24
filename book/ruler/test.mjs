// Fast deterministic self-test for book/ruler/core/*
// Run: node book/ruler/test.mjs
import assert from "node:assert/strict";
import { dieStats, formulaStats, rollOdds, expectedVersionDamage, strikeRepeatComparison, explodingDie } from "./core/dice.mjs";
import { buildNpc, evaluateEncounter, riderValue, areaTargetMultiplier } from "./core/bestiary.mjs";
import { evaluateAllCards, evaluateCard, extractTierDamage, loadLiveActionCards } from "./core/cards.mjs";
import { loadWeapons, weaponByName } from "./core/weapons.mjs";

// 1. Exact exploding-die closed form verified against Foundry's explodingDie simulation
for (const sides of [4, 6, 8, 10, 12]) {
  const ds = dieStats(sides, true);
  assert.equal(ds.mean, (sides + 2) / 2, `d${sides}! mean`);
  assert.equal(ds.explosionBonus, 0.5, `d${sides}! bonus`);

  // Deterministic LCG sanity check (200k rolls) against Foundry's explodingDie
  let seed = 1234567 + sides * 97;
  const rollFace = n => { seed = (seed * 1664525 + 1013904223) >>> 0; return (seed % n) + 1; };
  let sum = 0;
  const N = 100000;
  for (let i = 0; i < N; i++) sum += explodingDie(rollFace, sides);
  const emp = sum / N;
  assert.ok(Math.abs(emp - ds.mean) < 0.05, `d${sides}! empirical ${emp} vs exact ${ds.mean}`);
}

// 2. Formula parsing & Escalation die (Esc 2 -> d4 = 2.5)
const f1 = formulaStats("2 + 1d10! + 1dE", { esc: 2 });   // 2 + 6 + 2.5 = 10.5
assert.equal(f1.total, 10.5);
assert.equal(f1.explosionBonus, 0.5);
assert.ok(f1.explosionShare > 0.04 && f1.explosionShare < 0.05);

// 3. 2d12 odds & repeat Strike Doomed drop
const odds13 = rollOdds({ mod: 3, dc: 13 });
assert.ok(Math.abs((odds13.p1 + odds13.p2 + odds13.p3) - 1) < 1e-9);
assert.ok(odds13.pCrit > 0 && odds13.pCrit < odds13.p3);

const rep = strikeRepeatComparison({ t1: "2", t2: "2 + 1d8!", t3: "5 + 1d8!" }, { mod: 3, dc: 13 });
assert.ok(rep.repeat.total < rep.first.total, "Doomed repeat Strike deals less EV than 1st Strike");

const ev1 = expectedVersionDamage({ t1: "0", t2: "4 + 1d6!", t3: "8 + 1d8!" }, { mod: 3, dc: 13, targets: 2 });
assert.ok(ev1.total > ev1.perTarget * 1.99);

// 4. Chapter 14 Bestiary 3-rating CV & Encounter Score
const stdMod = buildNpc({ rank: "standard" });
assert.equal(stdMod.hp, 50);
assert.equal(stdMod.cv, 100);
assert.equal(stdMod.ad, 13);
// Chapter 14: every rank has Defenses 13 and Modifiers +2.
for (const rank of ["minion", "grunt", "standard", "elite"]) {
  const r = buildNpc({ rank });
  assert.deepEqual([r.ad, r.wd, r.arms, r.power], [13, 13, 2, 2], `${rank}: Defenses 13, Modifiers +2`);
}
// Chapter 14 Ratings: the steps' percentages are added (Health +12, Armor Defense +2, Arms -3, Speed 7 = +10 -> +21%).
assert.equal(buildNpc({ rank: "standard", hp: "high", ad: "high", arms: "low", speed: 7 }).cv, 120);
assert.equal(buildNpc({ rank: "standard", hp: "high", dmg: "low" }).cv, 100);   // "keeps its rank's CV"

const stdHighHp = buildNpc({ rank: "standard", hp: "high" });
assert.equal(stdHighHp.hp, 63);   // round(50 * 1.25)
assert.equal(stdHighHp.cv, 110);  // round5(100 * 1.12 = 112 -> 110)

const minion = buildNpc({ rank: "minion" });
assert.equal(minion.ticks, 3);
assert.equal(minion.cv, 30);

const withExtra = buildNpc({ rank: "standard", extraDmg: 42 });   // sqrt(2) * 100 ≈ 141.4 -> 140
assert.equal(withExtra.cv, 140);

assert.equal(riderValue("prone", { chance: 0.5 }), 2);
assert.equal(areaTargetMultiplier(2), 2);
assert.equal(areaTargetMultiplier(3), 2);

const normalEnc = evaluateEncounter([100, 100, 100], 4);
assert.equal(normalEnc.score, 38);
assert.equal(normalEnc.band, "Normal");

const deadlyEnc = evaluateEncounter([100, 100, 100, 100], 4);
assert.equal(deadlyEnc.score, 63);
assert.equal(deadlyEnc.band, "Deadly");

// 5. Live Stage 0 card evaluation, against numbers worked out by hand
// (Mod +2 vs Defense 13, Escalation 1, NPC Saves +2; E[dN!] = (N + 2) / 2; a Critical is Tier 3 plus its Critical row).
assert.equal(extractTierDamage("Deal 2 + 1d10! Sl damage."), "2 + 1d10!");
assert.equal(extractTierDamage("[V] 1[W] + [Mod]."), "1[W] + [Mod]");
assert.equal(extractTierDamage("[V] 2[W] + [Mod]; Hindered (EoT)."), "2[W] + [Mod]");
assert.equal(extractTierDamage("[V] [Mod]."), "[Mod]");
assert.equal(extractTierDamage("[R] 3d6 Ho; Pushed 3."), "3d6");

// Weapons come from Chapter 15's tables: [W] on each Tier, [D] its die.
assert.deepEqual(weaponByName("Longsword").tiers, ["0", "6 + 1d4!", "9 + 1d6!"]);
assert.equal(Object.values(loadWeapons()).filter(w => w.designed).length, 8, "the eight designed weapons are in the tables");
assert.equal(formulaStats("2[W] + [Mod]", { mod: 2, weaponTier: { w: "6 + 1d4!", d: "1d4!" } }).total, 20);   // 12 + 2d4! (6) + 2
assert.equal(formulaStats("1[W] + 1[D] + [Mod]", { mod: 2, weaponTier: { w: "9 + 1d6!", d: "1d6!" } }).total, 19);

// A Critical: Tier 3 plus the row; with no row, a Tier 3.
const o = rollOdds({ mod: 2, dc: 13 });
assert.ok(Math.abs(expectedVersionDamage({ t1: "0", t2: "0", t3: "10" }, { mod: 2 }).total - o.p3 * 10) < 1e-9);
assert.ok(Math.abs(expectedVersionDamage({ t1: "0", t2: "0", t3: "10", crit: "6" }, { mod: 2 }).total - (o.p3 * 10 + o.pCrit * 6)) < 1e-9);

const cards = loadLiveActionCards();
const evOf = (name, opts = {}, ver = 0) => {
  const c = cards.find(x => x.name === name);
  assert.ok(c, `card ${name} is live`);
  return evaluateCard(c, opts).versions[ver].perTarget;
};
const near = (got, want, label) => assert.ok(Math.abs(got - want) < 0.02, `${label}: ${got}, worked out by hand ${want}`);
near(evOf("Basic Attack", { weapon: "Longsword" }), 11.185, "Basic Attack, Longsword");
near(evOf("Basic Attack", { weapon: "Arming Sword" }), 8.484, "Basic Attack, Arming Sword");
near(evOf("Basic Attack", { weapon: "Hunting Bow" }), 6.505, "Basic Attack, Hunting Bow");
near(evOf("Basic Attack", { weapon: "Recurve Bow" }), 6.772, "Basic Attack, Recurve Bow");
near(evOf("Basic Attack", { weapon: "Dirk" }), 7.494, "Basic Attack, Dirk");
near(evOf("Smite"), 14.083, "Smite 2 AP, Longsword, Escalation 1");
near(evOf("Smite", { esc: 4 }), 26.083, "Smite 2 AP, Longsword, Escalation 4");
near(evOf("Quick Shots"), 10.760, "Quick Shots 2 AP, Hunting Bow");
near(evOf("Quick Shots", {}, 1), 13.917, "Quick Shots 3 AP, Hunting Bow");
near(evOf("Volley"), 9.649, "Volley, Hunting Bow, each target");
near(evOf("Circling Shot"), 6.499, "Circling Shot, Recurve Bow (since v0.0.858 the Basic Attack's lines without its Critical: 6.772 less 0.045 × 6.1)");
near(evOf("Fire Bolt"), 5.515, "Fire Bolt");
near(evOf("Word of Radiance"), 7.036, "Word of Radiance, each target (its Save +2: check/goldens.json; 6.964 until 2026-12-24, the Tiers turned over)");

const allCards = evaluateAllCards({ mod: 2, dc: 13, esc: 1 });
assert.ok(allCards.length >= 10, `expected >=10 evaluated Stage 0 cards, got ${allCards.length}`);
// No card's damage on one target is out of the game's range (the old 2[W] -> 21 dice bug gave 100+).
for (const c of allCards) for (const v of c.versions) assert.ok(v.perTarget < 60, `${c.name} ${v.label}: ${v.perTarget} per target`);

// 6. The playtest log analyzer: a made-up log whose totals are worked out by hand, the files it must refuse, and Lucas's logs against Foundry's own count.
const PT = await import("./core/playtest.mjs");
const made = {
  title: "Made up", outcome: "Victory",
  creatures: [{ id: "a", name: "Dave", side: "pc", maxHp: 50 }, { id: "b", name: "Lana", side: "pc", maxHp: 40 }, { id: "x", name: "Orc", side: "npc", maxHp: 50 }, { id: "y", name: "Wisp", side: "npc", maxHp: 24 }],
  log: [
    { r: 1, t: 0, k: "act", who: { id: "a" }, d: { name: "Smite", ap: 2, tg: [{ id: "x", tier: 3 }, { id: "y", tier: 1 }] } },
    { r: 1, t: 0, k: "dmg", who: { id: "x" }, d: { origin: { id: "a" }, n: 26, v: 20, r: 6, raw: 26, exDmg: 5, diceN: 3, exN: 1, exDmgN: 5, exFaces: { d8: { dice: 3, exploded: 1, exDmg: 5 } } } },
    { r: 1, t: 0, k: "turn", who: { id: "a" }, d: { apSpent: 0, apMax: 4 } },
    { r: 1, t: 1, k: "dmg", who: { id: "a" }, d: { origin: { id: "x" }, n: 11, v: 11, r: 0, raw: 14, reducedBy: 3 } },   // an enemy: 11 got through
    { r: 1, t: 1, k: "dmg", who: { id: "b" }, d: { origin: { id: "a" }, n: 8, v: 8, r: 0, raw: 8, ally: true } },          // an ally
    { r: 1, t: 1, k: "dmg", who: { id: "a" }, d: { origin: { id: "a" }, n: 3, v: 0, r: 3, raw: 3, ally: true } },          // itself
    { r: 2, t: 0, k: "dmg", who: { id: "b" }, d: { n: 5, v: 5, r: 0, raw: 5 } },                                             // no one named
    { r: 2, t: 0, k: "dmg", who: { id: "b" }, d: { n: 2, v: 2, r: 0, manual: true } },                                       // a correction by hand
    { r: 2, t: 0, k: "dmg", who: { id: "b" }, d: { origin: { id: "x" }, n: 40, v: 40, r: 0 }, off: true },                   // removed from the log
    { r: 2, t: 1, k: "dmg", who: { id: "y" }, d: { origin: { id: "x" }, n: 10, v: 0, r: 10, raw: 10, ally: true } },         // an enemy hit by its own side: not the party's
    { r: 2, t: 1, k: "heal", who: { id: "a" }, d: { n: 17, rp: 1 } },
    { r: 2, t: 1, k: "down", who: { id: "y" }, d: {} },
    { r: 2, t: 1, k: "move", who: { id: "x" }, d: { mode: "Advance", n: 5.2 } }
  ]
};
const read1 = x => PT.analyzeEncounter(PT.parseEncounterInput(JSON.stringify(x))[0]);
const a1 = read1(made);
assert.deepEqual(a1.party.from, { enemies: 11, nobody: 5, allies: 8, self: 3, hand: 2 });
assert.deepEqual([a1.party.net, a1.party.maxHp, a1.party.takenPct, a1.party.actualBand], [29, 90, 32.2, "Normal"]);
assert.deepEqual([a1.party.rp, a1.party.healed, a1.rounds, a1.pcCount, a1.npcCount], [1, 17, 2, 2, 2]);
assert.deepEqual(a1.tiers, { pc: [1, 0, 1], npc: [0, 0, 0] });
assert.deepEqual(a1.downs, ["R2 Wisp"]);
assert.deepEqual([a1.explosions.exploded, a1.explosions.exDmg, a1.explosions.swings.map(x => x.kind).join()], [1, 5, "Half-HP"]);
assert.equal(a1.anomalies.length, 2, "the 5.2 squares, and the 0 AP of a turn that used Smite");

// What it can't count is an error, with the reason; never a 0%.
for (const [text, why] of [["", /not JSON/], ["hello", /not JSON/], ["# 2d12 Encounter Report", /not JSON/], ["[]", /empty/]]) assert.throws(() => PT.parseEncounterInput(text), why);
const without = f => { const x = structuredClone(made); f(x); return x; };
for (const [f, why] of [
  [() => ({}), null],
  [x => { delete x.log; }, /no log lines/], [x => { x.log = []; }, /no log lines/], [x => { delete x.creatures; }, /no creatures/],
  [x => { x.creatures = x.creatures.slice(2); }, /isn't in the list|no PC/], [x => { x.creatures = x.creatures.slice(0, 2); }, /isn't in the list|no enemy/],
  [x => { x.creatures[0].maxHp = 0; }, /no Health Pool/], [x => { delete x.creatures[1].side; }, /no side/],
  [x => { x.log[3].who.id = "gone"; }, /isn't in the list/], [x => { delete x.log[3].d.n; }, /no number/], [x => { x.log[3].d.v = 4; }, /don't add up/], [x => { x.log[0].k = "spell"; }, /kind this tool doesn't know/]
]) { const go = () => read1(without(f)); if (why) assert.throws(go, why, String(f)); else go(); }

// Lucas's logs: the same total as Foundry's Encounter Log, and the parts add up to it.
globalThis.Hooks = { on() {}, once() {} }; globalThis.foundry = { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: C => C, DialogV2: {} } }, utils: {} };
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.game = {};
const fs = await import("node:fs"), LOGS = new URL("./logs/", import.meta.url);
const EL = await import("../../foundry/twod12/module/enclog.mjs");
const analyses = [];
for (const f of fs.readdirSync(LOGS).filter(x => x.endsWith(".json"))) for (const enc of PT.parseEncounterInput(fs.readFileSync(new URL(f, LOGS), "utf8"))) {
  if (enc.error) continue;
  const a = PT.analyzeEncounter(enc), theirs = EL.computeEncounterStats(enc.log, enc.creatures).party;
  assert.deepEqual([a.party.net, a.party.maxHp, a.party.rp, a.party.healed], [theirs.net, theirs.maxHp, theirs.rp, theirs.heal], `${f}: Foundry's count`);
  assert.equal(Object.values(a.party.from).reduce((x, y) => x + y, 0), a.party.net, `${f}: the parts`);
  analyses.push(a);
}
assert.ok(analyses.length >= 5, "the five playtests are read");
const roll = PT.aggregatePlaytests(analyses.slice(0, 2));
assert.equal(roll.count, 2);
assert.equal(roll.explosions.exDmg, analyses[0].explosions.exDmg + analyses[1].explosions.exDmg);

console.log(`book/ruler/test.mjs: ALL PASSED (${allCards.length} live Stage 0 cards, the log analyzer on a made-up log and ${analyses.length} real fights)`);
