// v0.0.696: Dice So Nice auto-activation alongside Quick Insert, and 2d12 Tactical HUD roll animation payload/hooks.
import fs from "node:fs";
import assert from "node:assert/strict";
import { buildRollAnim, buildSharedRollAnim, chainSum, finalTierClass } from "../../module/rollanim.mjs";

const ROOT = new URL("../../", import.meta.url).pathname;
const sys = JSON.parse(fs.readFileSync(ROOT + "system.json", "utf8"));
const twod12Src = fs.readFileSync(ROOT + "module/twod12.mjs", "utf8");
const animSrc = fs.readFileSync(ROOT + "module/rollanim.mjs", "utf8");

// 1. Recommended modules: both quick-insert and dice-so-nice
const recIds = (sys.relationships?.recommends ?? []).map(r => r.id);
assert.ok(recIds.includes("quick-insert"), "quick-insert recommended");
assert.ok(recIds.includes("dice-so-nice"), "dice-so-nice recommended");
assert.ok(twod12Src.includes('"diceSoNiceOffered"'), "diceSoNiceOffered world flag registered");
// v0.0.766 (Lucas: "just make the module disabled by default"): Dice So Nice is switched off once per world, no longer on
assert.ok(!twod12Src.includes('id: "dice-so-nice"'), "dice-so-nice no longer auto-enabled");
assert.ok(twod12Src.includes('config["dice-so-nice"] = false') && twod12Src.includes('"diceSoNiceOff"'), "dice-so-nice switched off once per world");
assert.ok(twod12Src.includes("registerRollAnim()"), "registerRollAnim hooked in twod12.mjs");
assert.ok(animSrc.includes("msg.blind && !game.user?.isGM"), "blind GM rolls guarded");

// 2. Exploding chain math
assert.equal(chainSum([4]), 4);
assert.equal(chainSum([12, 6]), 17);
assert.equal(chainSum([12, 12, 3]), 25);

// 3. Normal 2d12 + base mod + Boons & Banes
const normal = buildRollAnim({
  d1: [2], d2: [4], dropped: null, state: "", mod: 5, adj: 0, adjLabel: "",
  bo: 3, ba: 1, total: 13, dc: 13, tier: 2, crit: false, doubles: false,
  sources: [
    { name: "Flanking", boons: 1 },
    { name: "High Ground", boons: 1 },
    { name: "Blessed", boons: 1 },
    { name: "Dim Light", banes: 1 }
  ]
}, { title: "Longsword Strike", modLabel: "Might" });
assert.equal(normal.dice.length, 2);
assert.equal(normal.mods.length, 5);
assert.equal(chainSum(normal.dice[0].faces) + chainSum(normal.dice[1].faces) + normal.mods.reduce((a, m) => a + m.val, 0), 13);
assert.equal(finalTierClass(normal), "tier-2");

// 4. Favored 3d12 (keep 2, drop 1)
const fav = buildRollAnim({
  d1: [9], d2: [10], dropped: [3], state: "favored", mod: 3, adj: 0, bo: 1, ba: 0,
  total: 23, dc: 13, tier: 3, crit: false, doubles: false,
  sources: [{ name: "Feint", boons: 1 }]
}, { title: "Quick Shots", modLabel: "Agility" });
assert.equal(fav.dice.length, 3);
assert.equal(fav.dice[1].kept, false);
assert.equal(fav.dice[1].faces[0], 3);
assert.equal(finalTierClass(fav), "tier-3");

// 5. Exploding 12 + Critical
const crit = buildRollAnim({
  d1: [12, 6], d2: [12, 4], dropped: null, state: "", mod: 4, adj: 0, bo: 1, ba: 0,
  total: 37, dc: 13, tier: 3, crit: true, doubles: true,
  sources: [{ name: "Blessed", boons: 1 }]
}, { title: "Divine Smite", modLabel: "Might" });
assert.equal(chainSum(crit.dice[0].faces) + chainSum(crit.dice[1].faces) + crit.mods.reduce((a, m) => a + m.val, 0), 37);
assert.equal(finalTierClass(crit), "tier-crit");

// 6. Initiative (no DC -> neutral color) and shared multi-target dice
const init = buildRollAnim({
  d1: [7], d2: [8], dropped: null, state: "", mod: 2, adj: 0, bo: 0, ba: 0,
  total: 17, dc: 13, tier: 2, crit: false, doubles: false, sources: []
}, { title: "Aveline · Initiative", modLabel: "Instinct", dc: null });
assert.equal(init.dc, null);
assert.equal(finalTierClass(init), "");

const shared = buildSharedRollAnim({ d: [{ faces: [6] }, { faces: [9] }] }, { title: "Sweep", mod: 4, modLabel: "Might" });
assert.equal(shared.total, 19);
assert.equal(shared.dc, null);

console.log("recommends:", recIds.join(", "));
console.log("normal:", normal.total, finalTierClass(normal), "mods:", normal.mods.length);
console.log("favored:", fav.total, finalTierClass(fav), "dropped:", fav.dice[1].faces[0]);
console.log("crit:", crit.total, finalTierClass(crit), "exploding:", crit.dice.map(d => d.faces.join("->")).join(" + "));
console.log("init:", init.total, "dc:", init.dc, "| shared:", shared.total);
