// What each Weapon Technique is worth against a Basic Attack with its own weapon (Lucas, 2026-12-18: "10 to 35 percent more"; the price pass).
// The unit is the same as weapon-worth.mjs: damage at Arms +2 against Defense 13, the ruler's dice. A rider is converted to damage with
// Chapter 14's two conversions (an AP is about 3 damage, a Boon on an enemy's attack about 1) and its table; each line says where its number
// comes from. One use against one use: a Technique is a Round Action, so it is never Doomed, and neither is the Basic Attack it is set against
// (the first At-will Strike of the turn). Run: node book/ruler/technique-worth.mjs [--mod 1]
import { expectedVersionDamage, rollOdds } from "./core/dice.mjs";

const mod = Number(process.argv[process.argv.indexOf("--mod") + 1]) || 2;
const o = rollOdds({ mod, dc: 13 });
const dieOf = s => (String(s).match(/\d*d\d+!?/) ?? [""])[0];
const W = row => { const tiers = row.split("/").map(t => t.trim()); return { tiers, dice: tiers.map(dieOf) }; };
const WEAPON = {
  "Arming Sword": W("0 / 3 + 1d4! / 4 + 1d6!"), Longsword: W("0 / 6 + 1d4! / 9 + 1d6!"), Kukri: W("0 / 2 + 1d4! / 3 + 1d6!"), Dirk: W("0 / 2 + 1d4! / 4 + 1d4!"),
  Buckler: W("0 / 1d4! / 1 + 1d4!"), "Round Shield": W("0 / 1 + 1d4! / 2 + 1d4!"), "Hunting Bow": W("0 / 1 + 1d4! / 2 + 1d4!"), "Recurve Bow": W("0 / 1 + 1d4! / 1 + 1d6!"),
  Nadziak: W("0 / 2 + 1d4! / 5 + 1d6!"), Mattock: W("0 / 4 + 1d6! / 9 + 1d6!"),
};
const BA = { t1: "1d4!", t2: "1[W] + [Mod]", t3: "1[W] + 1[D] + [Mod]", crit: "1d10!" };
const ev = (tiers, weapon, x = {}) => expectedVersionDamage(tiers, { mod, dc: 13, weapon: WEAPON[weapon], ...x });
const f = x => (Math.round(x * 100) / 100).toFixed(2);
const pct = (a, b) => `${a >= b ? "+" : ""}${Math.round((a / b - 1) * 100)}%`;

// The riders' prices, in damage. [Ch14] is the Bestiary's table or conversions; [judgment] is Claude's, to check.
const R = {
  pressed: [1.5, "Pressed 1 (EoT): 1 Bane (Pressure) on each of its Strikes in its next turn: a Bane about 1 [Ch14], about 1½ Strikes a turn [judgment]"],
  winded: [0.75, "Winded 1 (EoT): its Body and Instinct 1 lower until its turn ends: the party's Shove, Trip, Grab and Body or Instinct Saves against it, when someone uses one [judgment, the widest guess]"],
  reposition: [1.5, "Reposition 1 / Slid 1: one square of Forced Movement, about half a 1 AP Shove [Ch14: an AP is 3; judgment: half]"],
  grabbed: [6, "Grabbed [Ch14 table]"],
  lingering: [9 / 5.5, "Lingering 1: Lingering 1d10 is 9 [Ch14] for 5.5 a tick, so a point of Lingering about 1.6"],
  evade: [2, "Evade 1 given free: an Evade Action is 1 AP (3 [Ch14]) but often unneeded [judgment: 2]"],
  guardShare: [0.10, "ignoring Guard: the Guard a target has, 4, on one Strike in ten [weapon-worth.mjs, Puncture's numbers]"],
};
const GUARD = 4;
const ignoreGuardWorth = (tiers, weapon) => { const t = ev(tiers, weapon).tiers, pr = [o.p1, o.p2, o.p3]; return R.guardShare[0] * [t.t1, t.t2, t.t3].reduce((s, d, i) => s + pr[i] * Math.min(GUARD, d), 0); };

const rows = [];
const line = (name, weapon, dmgTiers, riders, note = "", base = null) => {
  const dmg = ev(dmgTiers, weapon).total;
  const extra = riders.reduce((s, [, v]) => s + v, 0);
  const ba = base ?? ev(BA, weapon).total;
  rows.push({ name, weapon, dmg, riders, total: dmg + extra, ba, note });
};
const p = { t1: o.p1, t2: o.p2, t3: o.p3, t12: o.p1 + o.p2, t23: o.p2 + o.p3, all: o.p1 + o.p2 + o.p3 };

// Wounding Shot (Hunting Bow): Tier 1 [Mod]; Tier 2 1[W] + [Mod], Lingering 1 Pi; Tier 3 1[W] + [Mod], Lingering 2 Pi. Requirement: you haven't left your square.
line("Wounding Shot", "Hunting Bow", { t1: "[Mod]", t2: "1[W] + [Mod]", t3: "1[W] + [Mod]" },
  [["Lingering 1 on Tier 2, 2 on Tier 3", R.lingering[0] * (p.t2 + 2 * p.t3)]], "Requirement: you haven't left your square this turn (a circumstance)");
// Circling Shot (Recurve Bow): Setup Evade 1; Tier 1 nothing; Tier 2 1[W]; Tier 3 1[W] + [Mod], Evade 1.
line("Circling Shot", "Recurve Bow", { t1: "0", t2: "1[W]", t3: "1[W] + [Mod]" },
  [["Setup: Evade 1", R.evade[0]], ["Tier 3: Evade 1", R.evade[0] * p.t3]]);
// Seizing Cut (Arming Sword): Tier 1 Reposition 1; Tier 2 1[W], Reposition 1; Tier 3 1[W] + [Mod], Slid 1 then Grabbed. Requirement: a free hand.
line("Seizing Cut", "Arming Sword", { t1: "0", t2: "1[W]", t3: "1[W] + [Mod]" },
  [["Reposition 1 on Tiers 1 and 2", R.reposition[0] * p.t12], ["Tier 3: Slid 1, then Grabbed", (R.reposition[0] + R.grabbed[0]) * p.t3]], "Requirement: a free hand (the Arming Sword's row already pays for one)");
// Thwart Cut (Longsword): Tier 1 Pressed 1; Tier 2 1[W], Pressed 1; Tier 3 1[W] + [Mod], Pressed 2 (EoT).
line("Thwart Cut", "Longsword", { t1: "0", t2: "1[W]", t3: "1[W] + [Mod]" },
  [["Pressed 1 on Tiers 1 and 2, 2 on Tier 3", R.pressed[0] * (p.t12 + 2 * p.t3)]]);
// Hacking Draw (Kukri): Tier 1 Winded 1; Tier 2 1[W], Winded 1; Tier 3 1[W] + [Mod], Winded 2 (EoT).
line("Hacking Draw", "Kukri", { t1: "0", t2: "1[W]", t3: "1[W] + [Mod]" },
  [["Winded 1 on Tiers 1 and 2, 2 on Tier 3", R.winded[0] * (p.t12 + 2 * p.t3)]]);
// Gap Thrust (Dirk): Tier 1 [Mod]; Tier 2 1[W]; Tier 3 1[W] + [Mod] + 1[D]; ignores Guard.
{ const t = { t1: "[Mod]", t2: "1[W]", t3: "1[W] + 1[D] + [Mod]" }; line("Gap Thrust", "Dirk", t, [["Ignores Guard", ignoreGuardWorth(t, "Dirk")]]); }
// Boss Punch (Buckler, in the off hand): Tier 1 next Strike against it this turn +1 Boon; Tier 2 1[W], +1 Boon; Tier 3 1[W] + [Mod], +2 Boons;
// no off-hand Bane on it. The next Strike: a Basic Attack with the main-hand Arming Sword (judgment: the Buckler's usual partner).
{
  const next = b => ev(BA, "Arming Sword", { boons: b }).total - ev(BA, "Arming Sword").total;
  line("Boss Punch", "Buckler", { t1: "0", t2: "1[W]", t3: "1[W] + [Mod]" },
    [["the next Strike's Boons (Arming Sword's Basic Attack)", next(1) * p.t12 + next(2) * p.t3]],
    "set against the Buckler's off-hand Basic Attack (1 Bane, Light); without the Bane it would be the second number", ev(BA, "Buckler", { banes: 1 }).total);
}
// Raven's Beak (Mattock) against a Prone foe: a melee Strike against Prone gains 1 Boon, on both sides of the comparison.
rows.push((() => { const t = { t1: "1d4! + [Mod]", t2: "1[W] + 1[D] + [Mod]", t3: "1[W] + 3[D] + [Mod]" }; const vic = { ...BA, crit: "1d10! + 1d6!" };
  return { name: "Raven's Beak (Prone target)", weapon: "Mattock", dmg: ev(t, "Mattock", { boons: 1 }).total, riders: [], total: ev(t, "Mattock", { boons: 1 }).total, ba: ev(vic, "Mattock", { boons: 1 }).total, note: "decided at the band's top or over (a circumstance)" }; })());

console.log(`# Weapon Techniques against a Basic Attack, Arms +${mod} against Defense 13 (Tiers ${f(o.p1)} / ${f(o.p2)} / ${f(o.p3)}, Critical ${f(o.pCrit)})\n`);
console.log("| Technique | Weapon | Damage | Riders | Total | Basic Attack | Over it | Band 10% to 35% |\n|---|---|---:|---:|---:|---:|---:|---|");
for (const r of rows) {
  const ratio = r.total / r.ba - 1, where = ratio < 0.10 ? "under" : ratio > 0.35 ? "over" : "in";
  console.log(`| ${r.name} | ${r.weapon} | ${f(r.dmg)} | ${f(r.total - r.dmg)} | ${f(r.total)} | ${f(r.ba)} | ${pct(r.total, r.ba)} | ${where} |`);
}
// Shield Wall (Round Shield, 1R): an ally Struck while your shield is raised gains Shield 1 to Armor Defense against that Strike and takes 2 less
// Vigor damage. The Strike: a Basic Attack with an Arming Sword at Arms +2 (judgment: a stand-in for a one-handed foe). What it prevents, set
// against your own Basic Attack with the Round Shield for size only: it spends a Reaction, not an AP, and needs Raise Shield (1 AP) first.
{
  const foe = d => ev(BA, "Arming Sword", { dc: d });
  const before = foe(13).total, at14 = foe(14), oo = rollOdds({ mod, dc: 14 });
  const after = [["t1", oo.p1], ["t2", oo.p2], ["t3", oo.p3]].reduce((s, [k, pr]) => s + pr * Math.max(0, at14.tiers[k] - 2), 0) + oo.pCrit * Math.max(0, 0);
  console.log(`| Shield Wall (a Reaction) | Round Shield | prevents ${f(before - after)} | | ${f(before - after)} | ${f(ev(BA, "Round Shield").total)} | ${pct(before - after, ev(BA, "Round Shield").total)} | not an attack: see below |`);
  console.log(`\nShield Wall: a foe's Basic Attack (Arming Sword, Arms +2) deals ${f(before)} against Defense 13; against 14 and 2 less a hit, ${f(after)}: it prevents ${f(before - after)}. Opportunity Attack and the other Reactions have no price in this unit yet, so this row is a size, not a verdict.`);
}
// What each would be worth with the Basic Attack's own damage lines (1d4! / 1[W] + [Mod] / 1[W] + 1[D] + [Mod]) and its rider kept.
console.log("\nIf a Technique dealt the Basic Attack's damage and kept its rider (the rework of 2026-11-22 gave the Basic Attack [Mod] on Tier 2 and 1[D] on Tier 3; the Techniques kept the older lines). No Critical line, as no Technique has one:\n");
console.log("| Technique | Rider | Basic Attack + rider | Over a Basic Attack |\n|---|---:|---:|---:|");
const LINES = { t1: BA.t1, t2: BA.t2, t3: BA.t3 };   // a Technique has no Critical line: the Basic Attack's 1d10! is not copied
for (const r of rows.filter(x => !/Raven/.test(x.name))) { const rider = r.total - r.dmg, own = ev(LINES, r.weapon).total; console.log(`| ${r.name} | ${f(rider)} | ${f(own + rider)} | ${pct(own + rider, r.ba)} |`); }
console.log("\nThe riders, line by line:");
for (const r of rows) { console.log(`- **${r.name}:** ${r.riders.map(([n, v]) => `${n} ${f(v)}`).join("; ") || "none"}${r.note ? ` (${r.note})` : ""}`); }
console.log("\nThe prices used:");
for (const [k, [v, why]] of Object.entries(R)) console.log(`- ${k}: ${f(v)}. ${why}`);
console.log(`- Boss Punch without the off-hand Bane in its baseline: Basic Attack ${f(ev(BA, "Buckler").total)}.`);
