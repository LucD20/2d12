// What each finished weapon's row and properties are worth, in one unit (Lucas, 2026-12-18: "Put all weapons we have done so far").
// The unit: damage of one Basic Attack at Arms +2 against Defense 13 (Tiers 28% / 45% / 27%, Critical 4%), the ruler's dice.
// Every property is converted to that unit; each line says where its number comes from. Run: node book/ruler/weapon-worth.mjs [--mod 1]
import { expectedVersionDamage, rollOdds, formulaStats } from "./core/dice.mjs";

const mod = Number(process.argv[process.argv.indexOf("--mod") + 1]) || 2;
const o = rollOdds({ mod, dc: 13 });
const HIT23 = o.p2 + o.p3;                    // a row's flat number shows on Tiers 2 and 3
const dieOf = s => (String(s).match(/\d*d\d+!?/) ?? [""])[0];
const BA = { t1: "1d4!", t2: "1[W] + [Mod]", t3: "1[W] + 1[D] + [Mod]", crit: "1d10!" };
const rowWorth = row => { const tiers = row.split("/").map(t => t.trim()); return expectedVersionDamage(BA, { mod, dc: 13, weapon: { tiers, dice: tiers.map(dieOf) } }).total; };

// Puncture X (material): the Guard of a target in that material counts as X lower. Its worth: the extra damage against such a
// target with Guard 4 (ruler), times the share of Strikes that meet one (one in ten: judgment).
const PUNCTURE_SHARE = 0.10, PUNCTURE_GUARD = 4;
function punctureWorth(row, X) {
  const tiers = row.split("/").map(t => t.trim());
  const t = expectedVersionDamage(BA, { mod, dc: 13, weapon: { tiers, dice: tiers.map(dieOf) } }).tiers;
  const G = PUNCTURE_GUARD, pr = [o.p1, o.p2, o.p3];
  const extra = [t.t1, t.t2, t.t3].reduce((s, d, i) => s + pr[i] * (Math.min(G, d) - Math.min(Math.max(G - X, 0), d)), 0);
  return extra * PUNCTURE_SHARE;
}

const P = {
  melee: [0, "the baseline kind of weapon", "base"],
  ranged: [4 * HIT23, "range: 4 on Tiers 2 and 3 (a bow at b, one-handed melee at b + 2 with a free hand, two-handed at b + 4: equal totals make a free hand 2 and range 4)", "Lucas"],
  oneHand: [2 * HIT23, "a free hand (a shield, a second weapon, Handle): 2 on Tiers 2 and 3 (two hands are +2 a Tier over one)", "Lucas"],
  twoHand: [0, "no free hand", "Lucas"],
  strung: [0.2, "shoots with both hands, but the drawing hand counts as free for Handle between shots", "judgment"],
  longRange: [0.2, "Range 8 / 16 / 24 against 6 / 12 / 18", "judgment"],
  light: [0.5, "1 Bane instead of 2 in the off hand (a Bane about 1 damage on that Strike, not every turn), and the Light cards", "Ch14 + judgment"],
  thrown: [0.3, "a Range 4 Strike when needed, 1 less on Tiers 2 and 3, and the weapon leaves your hand", "judgment"],
  outOfFight: [0.1, "a Favored Check out of a fight", "judgment"],
  subtype2: [0.2, "a second subtype: the whole hit when a target resists the first", "judgment"],
  vicious: [null, "on a Critical, 1[D] more: Critical chance times the Tier 3 die", "ruler"],
  freeHandAction: [3 * 0.1, "a Basic Action without a free hand: saves a Regrip (1 AP, about 3 damage) one attack in ten", "Ch14 + judgment"],
  shield1: [1.0, "Raise Shield (Turn, 1 AP): +1 Armor Defense for a round; the option, net of its AP. The widest guess here", "judgment"],
};

const w = (name, rung, row, lines) => ({ name, rung, row, lines });
const weapons = [
  w("Arming Sword", "Swords, Basic", "0 / 3 + 1d4! / 4 + 1d6!", [["Melee", "melee"], ["One hand", "oneHand"], ["Slash / Pierce (2 subtypes)", "subtype2"]]),
  w("Longsword", "Swords, Basic", "0 / 6 + 1d4! / 9 + 1d6!", [["Melee", "melee"], ["Two-handed", "twoHand"], ["Slash / Pierce (2 subtypes)", "subtype2"]]),
  w("Kukri", "Knives, Basic", "0 / 2 + 1d4! / 3 + 1d6!", [["Melee", "melee"], ["One hand", "oneHand"], ["Light", "light"], ["Tool", "outOfFight"], ["Slash (1 subtype)", null]]),
  w("Dirk", "Knives, Basic", "0 / 2 + 1d4! / 4 + 1d4!", [["Melee", "melee"], ["One hand", "oneHand"], ["Light", "light"], ["Thrown 4 / 8 / 12", "thrown"], ["Concealable", "outOfFight"], ["Pierce / Slash (2 subtypes)", "subtype2"]]),
  w("Nadziak", "Picks, Basic", "0 / 2 + 1d4! / 5 + 1d6!", [["Melee", "melee"], ["One hand", "oneHand"], ["Puncture 2 (Mail)", ["puncture", 2]], ["Unassuming", "outOfFight"], ["Pierce / Blunt (2 subtypes)", "subtype2"]]),
  w("Mattock", "Picks, Basic", "0 / 4 + 1d6! / 9 + 1d6!", [["Melee", "melee"], ["Two-handed", "twoHand"], ["Puncture 3 (Mail)", ["puncture", 3]], ["Vicious", "vicious"], ["Relocate", "freeHandAction"], ["Tool", "outOfFight"], ["Pierce / Slash (2 subtypes)", "subtype2"]]),
  w("Buckler", "Shields, Basic", "0 / 1d4! / 1 + 1d4!", [["Melee", "melee"], ["One hand", "oneHand"], ["Light", "light"], ["Shield 1", "shield1"], ["Blunt (1 subtype)", null]]),
  w("Round Shield", "Shields, Basic", "0 / 1 + 1d4! / 2 + 1d4!", [["Melee", "melee"], ["One hand", "oneHand"], ["Shield 1", "shield1"], ["Shove", "freeHandAction"], ["Blunt (1 subtype)", null]]),
  w("Hunting Bow", "Bows, Basic", "0 / 1 + 1d4! / 2 + 1d4!", [["Ranged 8 / 16 / 24", "ranged"], ["Range 8 against 6", "longRange"], ["Strung (both hands to shoot)", "strung"], ["Projectile", null], ["Pierce (1 subtype)", null]]),
  w("Recurve Bow", "Bows, Basic", "0 / 1 + 1d4! / 1 + 1d6!", [["Ranged 6 / 12 / 18", "ranged"], ["Strung (both hands to shoot)", "strung"], ["Projectile", null], ["Pierce (1 subtype)", null]]),
];

const f = x => (Math.round(x * 100) / 100).toFixed(2);
const tag = { Lucas: "[Lucas]", ruler: "[ruler]", judgment: "[judgment]", "Ch14 + judgment": "[Ch14, judgment]", base: "" };
console.log(`# Weapon worth, Arms +${mod} against Defense 13 (Tiers ${f(o.p1)} / ${f(o.p2)} / ${f(o.p3)}, Critical ${f(o.pCrit)})\n`);
const totals = [];
for (const x of weapons) {
  console.log(`**${x.name}** (${x.rung})`);
  let total = 0;
  for (const [label, key] of x.lines) {
    let v = 0, src = "";
    if (key === null) { v = 0; src = ""; }
    else if (Array.isArray(key)) { v = punctureWorth(x.row, key[1]); src = "[ruler, judgment]"; }
    else if (key === "vicious") { const tiers = x.row.split("/").map(t => t.trim()); v = o.pCrit * formulaStats(dieOf(tiers[2])).total; src = "[ruler]"; }
    else { v = P[key][0]; src = tag[P[key][2]] ?? ""; }
    total += v;
    console.log(`- ${label}: ${f(v)} ${src}`.trimEnd());
  }
  const r = rowWorth(x.row); total += r;
  console.log(`- [V] ${x.row}: ${f(r)} [ruler]`);
  console.log(`- **Total: ${f(total)}**\n`);
  totals.push([x.name, x.rung, total]);
}
console.log("| Weapon | Group | Total |\n|---|---|---|");
for (const [n, g, t] of totals) console.log(`| ${n} | ${g} | ${f(t)} |`);
console.log("\nThe price list:");
for (const [k, [v, why, src]] of Object.entries(P)) if (v !== null) console.log(`- ${k}: ${f(v)} ${tag[src] ?? ""} ${why}`);
console.log(`- puncture: the extra damage against a target in that material with Guard ${PUNCTURE_GUARD} (ruler), times one Strike in ${Math.round(1 / PUNCTURE_SHARE)} meeting one (judgment)`);
