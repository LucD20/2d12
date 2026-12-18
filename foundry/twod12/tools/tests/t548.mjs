// Run with: node tools/tests/run.mjs (or node tools/tests/t548.mjs; build the packs first)
// v0.0.793 (Lucas, 2026-12-16, "run the armor pass, P3-P5 and the 17 armors"; the armor plan, decisions of 2026-12-14): the 17 armors are data
// (rules[]) on the new pieces: P3 the facts X:engaged and user:flanks (and user:ally / user:enemy on a roll), read on the map through gates;
// P4 limits spaceBlocksEnemies (Milanese) and firstSquareOnly (Cuir Bouilli), the stat sizeRank (Foot Combat); P5 a gained weapon property
// (Maximilian: the Fists need no free hand). C7: a chip's Check uses up its once-a-round rules.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const ES = await import(ROOTURL + "module/escalation.mjs");
const MV = await import(ROOTURL + "module/move.mjs");
const FI = await import(ROOTURL + "module/fists.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const armor = name => K.ruleHosts().find(h => h.type === "armor" && h.name === name);
const ctx = { host: "armor", originName: "Nari", aimName: "Goblin A" };

console.log("--- 1. the 17 armors: each rule is whole, says its words, and has no issue");
const NAMES = ["Buff Coat", "Arming Doublet", "Cuir Bouilli", "Gambeson", "Brigandine", "Lamellar", "Almain Rivet", "Coat of Plates", "Reiver's Jack", "Hauberk",
  "Corslet", "Field Harness", "Gothic Harness", "Milanese Harness", "Foot Combat Harness", "Lancer's Harness", "Maximilian Harness"];
const all = K.ruleHosts().filter(h => h.type === "armor");
check("the shipped armors are the 17, no other", all.length === 17 && NAMES.every(n => armor(n)), all.map(h => h.name));
for (const n of NAMES) {
  const h = armor(n); if (!h) continue;
  const rules = h.system.rules.map(r => FR.normRule(r));
  const issues = rules.flatMap(r => FR.ruleIssues ? FR.ruleIssues(r) : []);
  console.log(`${n}: ${rules.map(r => FR.plainText(FR.sentence(r, ctx))).join(" | ")}`);
  check(`${n}: ${rules.length} rule(s), none empty, no issue`, rules.length > 0 && !rules.some(r => FR.isEmptyRule(r)) && issues.length === 0, issues);
}

console.log("--- 2. P3: Engaged, flanking and sides come from the map's gates (none: unknown)");
const view = (actor, bearer) => RQ.creatureView(actor, { bearer });
const me = { uuid: "Actor.me", name: "Sylwen", system: {}, statuses: new Set(), effects: [], items: [] };
const orc = { uuid: "Actor.orc", name: "Orc Warrior", system: {}, statuses: new Set(), effects: [], items: [] };
check("no gate: Engaged, flanks and enemy are unknown (null)", view(me, me).engaged === null && view(orc, me).flanks === null && view(orc, me).enemy === null);
ES.setMapGate("engaged", a => a === me);
ES.setMapGate("flanks", (roller, bearer) => roller === orc && bearer === me);
ES.setMapGate("side", (a, b) => (a === orc ? "enemy" : "ally"));
check("with the gates: Sylwen is Engaged, the Orc flanks her, the Orc is an enemy", view(me, me).engaged === true && view(orc, me).flanks === true && view(orc, me).enemy === true && view(orc, me).ally === false);
const v = view(orc, me); v.enemy = false;
check("a moment that sets the side wins over the map", v.enemy === false);
const fam = { self: "self:engaged", flanks: "user:flanks" };
check("the facts' menu offers self:engaged and user:flanks", Object.values(fam).every(k => JSON.stringify(src("module/facts.mjs")).includes(k)));
ES.setMapGate("engaged", null); ES.setMapGate("flanks", null); ES.setMapGate("side", null);
check("the gates unset: unknown again", view(me, me).engaged === null);
check("a token's move re-prepares the creatures whose stats read Engaged (an Advance reads the prepared Speed)", /Hooks\.on\("updateToken"[^\n]*refreshEngaged/.test(src("module/mapfacts.mjs")) && src("module/mapfacts.mjs").includes("a.reset()"));
check("mapfacts registers the three gates at setup", /registerMapFacts/.test(src("module/twod12.mjs")) && ["engaged", "flanks", "side"].every(g => src("module/mapfacts.mjs").includes(`setMapGate("${g}"`)));

console.log("--- 3. Buff Coat: +1 Speed while not Engaged (a bonus)");
const bc = FR.normRule(armor("Buff Coat").system.rules[0]);
check("its rule: stats speed 1, not while Engaged, a bonus", bc.ruleType === "stats" && bc.stat === "speed" && JSON.stringify(bc.when) === JSON.stringify([{ not: "self:engaged" }]) && bc.countsAs === "bonus", bc);

console.log("--- 4. P4: Size Rank against an Action (Foot Combat Harness)");
const fc = armor("Foot Combat Harness").system.rules.map(r => FR.normRule(r));
const sz = fc.find(r => r.ruleType === "stats" && r.stat === "sizeRank");
check("its Size Rank rule names Grab, Trip, Shove, Haul or Relocate by an enemy", !!sz && JSON.stringify(sz.when).includes("user:enemy") && ["grab", "trip", "shove", "haul", "relocate"].every(a => JSON.stringify(sz.when).includes(a)), sz);
const fx = (rules, name = "x") => ({ id: name, uuid: `Actor.t.ActiveEffect.${name}`, name, origin: "", disabled: false, statuses: new Set(), flags: { twod12: { rules } }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } });
const creature = (id, effects = [], sys = {}) => { const e = [...effects]; e.get = i => e.find(x => x.id === i);
  return { id, uuid: `Actor.${id}`, name: id, type: "character", effects: e, statuses: new Set(), items: [], itemTypes: { feature: [], talent: [], action: [], weapon: [], armor: [], gear: [] },
    system: { size: 3, escalation: 1, speed: 5, attributes: { body: 2, mind: 1, appeal: 1, instinct: 1 }, skills: {}, ...sys }, flags: { twod12: {} }, getFlag() { return undefined; }, getActiveTokens: () => [] }; };
const wearer = creature("aveline", [fx(fc, "fc")]), foe = creature("orc");
ES.setMapGate("side", () => "enemy");
const grab = RQ.sizeRankAgainst(wearer, foe, ["melee"], { name: "Grab", basicKey: "grab" });
const strike = RQ.sizeRankAgainst(wearer, foe, ["melee", "strike"], { name: "Strike" });
ES.setMapGate("side", () => "ally");
const willing = RQ.sizeRankAgainst(wearer, foe, ["melee"], { name: "Grab", basicKey: "grab" });
ES.setMapGate("side", null);
console.log(`Size 3 wearer: an enemy's Grab ${grab}, a Strike ${strike}, an ally's Grab ${willing}`);
check("an enemy's Grab counts her 1 Size Rank higher; a Strike or an ally's Grab doesn't", grab === 4 && strike === 3 && willing === 3);
check("the Requirements read the Size Rank against the Action", src("module/actions.mjs").includes("sizeRankAgainst(") && src("module/config.mjs").includes("opts.targetSize"));

console.log("--- 5. P4: Milanese's space blocks enemies even while Bloodied");
const mil = creature("mil", [fx(armor("Milanese Harness").system.rules.map(r => FR.normRule(r)), "mil")], { bloodied: true });
check("blocksEnemies: the Milanese wearer yes, another no", MV.blocksEnemies(mil) === true && MV.blocksEnemies(foe) === false);
const way = a => MV.wayKind({ actor: a, document: { disposition: 1 } }, { actor: foe, disposition: -1 });
console.log("a Bloodied Milanese wearer's space, for an enemy:", JSON.stringify(way(mil)), "| a Bloodied creature without it:", JSON.stringify(way(creature("b", [], { bloodied: true }))));
check("an enemy can't pass a Bloodied Milanese wearer as it passes another Bloodied creature", JSON.stringify(way(mil)) !== JSON.stringify(way(creature("b", [], { bloodied: true }))));

console.log("--- 6. P4: Cuir Bouilli: only its Evade's first square of Difficult Terrain costs nothing extra");
const cb = creature("cb", [fx(armor("Cuir Bouilli").system.rules.map(r => FR.normRule(r)), "cb")]);
console.log("actionTerrain: Evade", JSON.stringify(MV.actionTerrain(cb, "Evade")), "| Advance", JSON.stringify(MV.actionTerrain(cb, "Advance")), "| no armor", JSON.stringify(MV.actionTerrain(foe, "Evade")));
check("Evade: dt1; any other Action or no armor: none", MV.actionTerrain(cb, "Evade") === "dt1" && MV.actionTerrain(cb, "Advance") === "" && MV.actionTerrain(foe, "Evade") === "");
check("it isn't a standing ignore (the walk still pays Difficult Terrain)", MV.ignoresDtAlways(cb) === false);
const mv = src("module/move.mjs");
check("the move reads it: the flag from actionTerrain, the first square off, then dt0", mv.includes("actionTerrain(") && src("module/moveplan.mjs").includes('setTerrain = "dt0"') && src("module/moveplan.mjs").includes('tm === "firstFree"'));

console.log("--- 7. P5: Maximilian: the Fists need no free hand, and aren't Non-threatening");
const mx = armor("Maximilian Harness").system.rules.map(r => FR.normRule(r));
const fists = { name: "Fists", getFlag: (sc, k) => sc === "twod12" && k === "fists", system: { wielded: false, hands: 1, traits: new Set(["barehanded", "melee"]) } };
const pike = { name: "Pike", getFlag: () => undefined, system: { wielded: true, hands: 2, traits: new Set(["melee"]) } };
const handsFull = rules => { const c = creature("max", rules ? [fx(rules, "mx")] : []); c.itemTypes.weapon = [fists, pike]; return c; };
const withMx = handsFull(mx), without = handsFull(null);
check("gainedProps: the Fists gain Needs no free hand; the Pike gains nothing", FI.gainedProps(withMx, fists).has("nofreehand") && FI.gainedProps(withMx, pike).size === 0);
check("lostProps: the Fists lose Non-threatening", FI.lostProps(withMx, fists).has("nonthreatening"));
check("both hands on a Pike: the Fists are usable with Maximilian, not without", FI.fistsUsable(withMx) === true && FI.fistsUsable(without) === false);
check("a weapon property rule's words name it", mx.map(r => FR.plainText(FR.sentence(r, ctx))).join(" ").toLowerCase().includes("free hand"));
check("activeWeapons reads fistsUsable", src("module/fists.mjs").includes("const fists = fistsUsable(actor)"));
check("no armor: gainedProps is empty", FI.gainedProps(without, fists).size === 0);

console.log("--- 8. C7: a chip's Check uses up its once-a-round rules");
check("inline.mjs calls useOnceModifiers after a chip's Check", /useOnceModifiers\(actor, rollTr, chipRollTargets\(cfg, (list0|live)\)/.test(src("module/inline.mjs")));

console.log("--- 9. the armor Reactions and the armor's Actions link are gone");
check("no armor Reaction card", !/"name": "(Drop & Absorb|Slip Aside|Catch the Blade|Steel Rebound)"/.test(fs.readFileSync(new URL("../../book/cards/stage0/gear.json", ROOTURL), "utf8")));
check("no armorId plumbing", !["module/actions.mjs", "module/grants.mjs", "module/usage.mjs", "module/pcsheet.mjs"].some(f => src(f).includes("armorId")));

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exitCode = 1;
