// Fast deterministic self-test for book/ruler/core/*
// Run: node book/ruler/test.mjs
import assert from "node:assert/strict";
import { dieStats, formulaStats, rollOdds, expectedVersionDamage, strikeRepeatComparison, explodingDie } from "./core/dice.mjs";
import { buildNpc, evaluateEncounter, riderValue, areaTargetMultiplier } from "./core/bestiary.mjs";
import { evaluateAllCards, extractTierDamage } from "./core/cards.mjs";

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

// 5. Live Stage 0 card evaluation
assert.equal(extractTierDamage("Deal 2 + 1d10! Sl damage."), "2 + 1d10!");
const allCards = evaluateAllCards({ mod: 3, dc: 13, esc: 1, weaponDie: "1d8!" });
assert.ok(allCards.length >= 10, `expected >=10 evaluated Stage 0 cards, got ${allCards.length}`);

// 6. Playtest Log Analyzer (JSON + Markdown, explosion bonus & swing detection, anomaly flags, rollup)
const PT = await import("./core/playtest.mjs");
const sampleJson = JSON.stringify({
  title: "Playtest Sample",
  outcome: "Victory",
  creatures: [
    { id: "pc1", fullName: "Aveline", side: "pc", maxHp: 50 },
    { id: "npc1", fullName: "Orc Warrior", side: "npc", maxHp: 50, cv: 100 }
  ],
  log: [
    { r: 1, k: "act", who: { id: "pc1" }, d: { name: "Smite", target: { id: "npc1" } } },
    { r: 1, k: "dmg", who: { id: "npc1" }, d: { origin: { id: "pc1" }, target: { id: "npc1" }, n: 26, raw: 26, ex: 1, exDmg: 5, diceN: 3, exN: 1, exDmgN: 5, exFaces: { d8: { dice: 3, exploded: 1, exDmg: 5 } } } },
    { r: 1, k: "dmg", who: { id: "pc1" }, d: { origin: { id: "npc1" }, target: { id: "pc1" }, n: 20, raw: 20 } },
    { r: 1, k: "move", who: { id: "npc1" }, d: { sq: 5.2 } },
    { r: 1, k: "turn", who: { id: "npc1" }, d: { apSpent: 0, apMax: 4, actionsUsed: 2 } }
  ]
});
const a1 = PT.analyzeEncounter(PT.parseEncounterInput(sampleJson), { nPcs: 1 });
assert.equal(a1.party.takenPct, 40);
assert.equal(a1.party.actualBand, "Normal");
assert.equal(a1.explosions.exploded, 1);
assert.equal(a1.explosions.exDmg, 5);
assert.equal(a1.explosions.swings.length, 1);
assert.equal(a1.explosions.swings[0].kind, "Half-HP");
assert.equal(a1.anomalies.length, 2);

const sampleMd = `# 2d12 Encounter Report — MD Test (2 rounds · Victory)
## Incoming Damage & Health Pressure (% of Max HP)
| Creature | Raw | Reduced | Self/Ally | Adjust | Net ([V]/[R]) | Max HP | Heal (RP) | Current | Taken % | Attempted % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Aveline | 20 | 0 | 0 | 0 | 20 (20/0) | 50 | 0 (0) | 30 | **40%** | 40% |
| **Party Total** | **20** | **0** | **0** | **0** | **20 (20/0)** | **50** | **0 (0)** | **30** | **40%** | **40%** |
| Orc Warrior | 50 | 0 | 0 | 0 | 50 (50/0) | 50 | 0 (0) | 0 | **100%** | 100% |

**Exploding dice:** 2/10 (20%) · **+7 bonus dmg** — Aveline 2/10 (+7)
`;
const a2 = PT.analyzeEncounter(PT.parseEncounterInput(sampleMd), { enemyCvs: [100], nPcs: 1 });
assert.equal(a2.explosions.exDmg, 7);
const roll = PT.aggregatePlaytests([a1, a2]);
assert.equal(roll.count, 2);
assert.equal(roll.explosions.exDmg, 12);
assert.ok(PT.formatPlaytestReport(roll).includes("+12 bonus damage"));

console.log(`book/ruler/test.mjs: ALL PASSED (${allCards.length} live Stage 0 cards + Playtest Analyzer)`);
