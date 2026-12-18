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

// The eight as decided card by card with Lucas (2026-12-18; book/cards/technique-worth.md, "His decisions, card by card").
const BAL = { t1: "1d4!", t2: "1[W] + [Mod]", t3: "1[W] + 1[D] + [Mod]" };   // the Basic Attack's lines, no Critical
const DICE = { t1: "1d4!", t2: "1[W] + 1[D]", t3: "1[W] + 2[D] + [Mod]" };   // Hacking Draw's and Gap Thrust's
const sq2 = R.reposition[0] + 1.0;   // two squares: the first 1.5, the second 1.0 [judgment]
// Wounding Shot (Hunting Bow): Basic Attack lines; Lingering 2 Pi on Tier 2, 3 on Tier 3. Requirement: you haven't left your square.
line("Wounding Shot", "Hunting Bow", BAL, [["Lingering 2 on Tier 2, 3 on Tier 3", R.lingering[0] * (2 * p.t2 + 3 * p.t3)]], "Requirement: you haven't left your square this turn (a circumstance: the band's top or over)");
// Circling Shot (Recurve Bow): Setup Evade 1; Basic Attack lines.
line("Circling Shot", "Recurve Bow", BAL, [["Setup: Evade 1", R.evade[0]]]);
// Seizing Cut (Arming Sword): Tier 1 Reposition 2; Tier 2 1[W] + [Mod], Reposition 2; Tier 3 1[W] + [Mod], Slid 2 then Grabbed. Requirement: a free hand.
line("Seizing Cut", "Arming Sword", { t1: "0", t2: "1[W] + [Mod]", t3: "1[W] + [Mod]" },
  [["Reposition 2 on Tiers 1 and 2", sq2 * p.t12], ["Tier 3: Slid 2, then Grabbed", (sq2 + R.grabbed[0]) * p.t3]], "Requirement: a free hand (the Arming Sword's row already pays for one)");
// Thwart Cut (Longsword): Basic Attack lines; Pressed 1 / 2 / 2 (EoT).
line("Thwart Cut", "Longsword", BAL, [["Pressed 1 on Tier 1, 2 on Tiers 2 and 3", R.pressed[0] * (p.t1 + 2 * p.t23)]]);
// Hacking Draw (Kukri): 1d4! / 1[W] + 1[D] / 1[W] + 2[D] + [Mod]; Winded 1 / 1 / 2 (EoT).
line("Hacking Draw", "Kukri", DICE, [["Winded 1 on Tiers 1 and 2, 2 on Tier 3", R.winded[0] * (p.t12 + 2 * p.t3)]]);
// Gap Thrust (Dirk): 1d4! / 1[W] + 1[D] / 1[W] + 2[D] + [Mod]; ignores Guard.
line("Gap Thrust", "Dirk", DICE, [["Ignores Guard", ignoreGuardWorth(DICE, "Dirk")]]);
// Boss Punch (Buckler, in the off hand): Basic Attack lines; the next Strike against it this turn gains 1 / 2 / 2 Boons; no off-hand Bane on it.
// The next Strike: a Basic Attack with the main-hand Arming Sword (judgment: the Buckler's usual partner).
{
  const next = b => ev(BA, "Arming Sword", { boons: b }).total - ev(BA, "Arming Sword").total;
  line("Boss Punch", "Buckler", BAL, [["the next Strike's Boons (Arming Sword's Basic Attack)", next(1) * p.t1 + next(2) * p.t23]],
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
// Shield Wall (Round Shield, 1R): an ally Struck while your shield is raised gains Shield 1 to Armor Defense against that Strike and takes
// 8 + your Arms Modifier less Vigor damage. A Reaction is paid with 1 AP like a Basic Attack, so it takes the same band (Lucas, 2026-12-18). The foe is
// the Standard (Chapter 14), its Modifier yours, its Tier 1 nothing: an Interrupt is seen before it is spent, so it meets the 2 AP Round Action
// (15 / 23½); the Basic attack (1 + 1d10! / 7 + 1d12!, about 7.1 / 14.1) for size. A Critical adds its row (1d10!, about 6.1) to Tier 3.
{
  const sw = ([t2, t3]) => { const o0 = rollOdds({ mod, dc: 13 }), o1 = rollOdds({ mod, dc: 14 }), cut = x => Math.max(0, x - 8 - mod), ce = 6.11;
    const before = o0.p2 * t2 + o0.p3 * t3 + o0.pCrit * ce;
    return before - (o1.p2 * cut(t2) + (o1.p3 - o1.pCrit) * cut(t3) + o1.pCrit * cut(t3 + ce)); };
  const ba = ev(BA, "Round Shield").total, ra = sw([15, 23.5]), basic = sw([7.11, 14.09]);
  console.log(`\n| Shield Wall (a Reaction) | Round Shield | prevents | ${f(ra)} | Basic Attack ${f(ba)} | ${pct(ra, ba)} | against the Standard's Round Action; its Basic attack: ${f(basic)}, ${pct(basic, ba)} |`);
}
console.log("\nThe riders, line by line:");
for (const r of rows) { console.log(`- **${r.name}:** ${r.riders.map(([n, v]) => `${n} ${f(v)}`).join("; ") || "none"}${r.note ? ` (${r.note})` : ""}`); }
console.log("\nThe prices used:");
for (const [k, [v, why]] of Object.entries(R)) console.log(`- ${k}: ${f(v)}. ${why}`);
console.log(`- Boss Punch without the off-hand Bane in its baseline: Basic Attack ${f(ev(BA, "Buckler").total)}.`);
