// Run with: node tools/tests/run.mjs (or node tools/tests/t597.mjs; build the packs first)
// v0.0.879 (E10 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "Build both"; the copy "Same as hers"; the Special "Checked live"; the [Woven]
// endings "Yes, that way"): Borrowed Pace. stats speed countsAs atMost (speedmods.mjs: a cap, its formula reading the Effect's origin); atMoment's
// moment effectGain with does copiesApplied (effectcopy.mjs: when its origin gains Prone or Hindered, its bearer gains the same); the fact
// self:outpaced:aim (speedmods.mjs outpacedBy: the creature it is aimed at is faster, before any cap); the three Effects and the card.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const SM = await import(ROOTURL + "module/speedmods.mjs");
const EC = await import(ROOTURL + "module/effectcopy.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const fx = n => JSON.parse(src(`packs/_source/effects/${n}.effect.json`)).system;
const PLAIN = fx("borrowed-pace"), PACE = fx("borrowed-pace-pace");

console.log("--- 1. The rules");
const cap = FR.normRule(PLAIN.rules[0]), copy = FR.normRule(PLAIN.rules[1]), pace = FR.normRule(PACE.rules[0]);
check("a Speed cap keeps atMost; a Defense can't", cap.countsAs === "atMost" && FR.normRule({ ruleType: "stats", stat: "defense", amount: 1, countsAs: "atMost" }).countsAs === "bonus");
check("effectGain and copiesApplied are kept", copy.moment === "effectGain" && copy.does === "copiesApplied");
check("no issues", [cap, copy, pace].every(r => !FR.ruleIssues(r).length), [cap, copy, pace].map(FR.ruleIssues));
const S = r => FR.plainText(FR.sentence(r));
console.log(`  "${S(cap)}" | "${S(copy)}" | "${S(pace)}"`);
check("the cap's sentence", S(cap) === "Every Speed can't exceed the origin's Speed.", S(cap));
check("the copy's sentence and label", S(copy) === "When the origin gains Prone or Hindered, given on a Tier 1: they gain the same, for as long." && FR.ruleLabel(copy).startsWith("Origin gains Prone/Hindered: the same"), [S(copy), FR.ruleLabel(copy)]);
check("the Special's sentence", S(pace) === "+1 bonus to every Speed (Support), while the creature it is aimed at is faster than them.", S(pace));
check("a cap is a debuff", FR.TYPE_INFO?.stats?.polarity ? FR.TYPE_INFO.stats.polarity(cap).debuff === 1 : /r\.countsAs === "atMost" && r\.stat === "speed"\) debuff\+\+/.test(src("module/fxrules.mjs")));

console.log("--- 2. The Speed");
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const eff = (id, rules, origin, aim = "") => ({ id, name: id, origin, disabled: false, flags: { twod12: { rules: rules.map(FR.normRule), ...(aim ? { aimUuid: aim } : {}) } }, getFlag });
const mk = (id, speed, effects = []) => ({ id, name: id, documentName: "Actor", uuid: `Actor.${id}`, type: "npc", effects, items: [], itemTypes: {}, statuses: new Set(), system: { speed, moveSpeed: speed, speedMinus: 0 }, flags: {}, getFlag });
const T = mk("T", 7), Z = mk("Z", 5);
const ACTORS = { "Actor.T": T, "Actor.Z": Z };
globalThis.fromUuidSync = u => ACTORS[u] ?? null;
T.effects.push(eff("Borrowed Pace", PLAIN.rules, "Actor.Z"));
check("the target's Speed 7 is capped at the caster's 5", SM.applySpeedMods(T, 7) === 5, SM.applySpeedMods(T, 7));
check("a slower target keeps its Speed", SM.applySpeedMods(T, 4) === 4);
check("the caster gone: no cap", (() => { delete ACTORS["Actor.Z"]; const v = SM.applySpeedMods(T, 7); ACTORS["Actor.Z"] = Z; return v === 7; })());
Z.effects.push(eff("Borrowed Pace (Pace)", PACE.rules, "Actor.Z", "Actor.T"));
check("the target is faster (7, before the cap): the caster has +1 (6)", SM.outpacedBy(Z, T) === true && SM.applySpeedMods(Z, 5) === 6, SM.applySpeedMods(Z, 5));
Z.system.moveSpeed = SM.applySpeedMods(Z, 5);
check("the cap follows the caster's Speed with its +1 (6)", SM.applySpeedMods(T, 7) === 6);
T.system.speed = 5;
check("a target as fast as the caster: no +1", SM.outpacedBy(Z, T) === false && SM.applySpeedMods(Z, 5) === 5);
T.system.speed = 7;

console.log("--- 3. The copy");
const applied = c => ({ name: c, condition: x => (x === c ? true : false), effect: x => x === c, rounds: 1 });
const onTier = n => { T.effects.splice(0, T.effects.length, eff("Borrowed Pace", PLAIN.rules, "Actor.Z")); T.effects[0].flags.twod12.cause = { tier: n }; };
onTier(2); check("a Tier 2: nothing is copied", EC.copiesFor([T, Z], Z, applied("prone")).length === 0);
onTier(1);
const W = mk("W", 6);
check("the caster gains Prone: the target copies it", EC.copiesFor([T, Z], Z, applied("prone")).map(c => c.holder.id).join() === "T", EC.copiesFor([T, Z], Z, applied("prone")));
check("Hindered too; Dazed not", EC.copiesFor([T], Z, applied("hindered")).length === 1 && EC.copiesFor([T], Z, applied("dazed")).length === 0);
check("another creature gaining Prone: no copy; the holder itself: none", EC.copiesFor([T], W, applied("prone")).length === 0 && EC.copiesFor([T], T, applied("prone")).length === 0);
const C = src("module/effectcopy.mjs"), E = src("module/effects.mjs");
check("a copy keeps the duration and isn't copied again; createEffect calls it", /if \(over\?\.copied/.test(C) && /\{ \.\.\.same, copied: true \}/.test(C) && /afterEffectGained\(actor, item, origin, over, extra\)/.test(E));

console.log("--- 4. The data");
const WOVEN = { duration: { until: "rounds", rounds: 2 }, originBecomes: ["down", "bloodied", "strained"] };
check("2 rounds, ending when the caster goes Down or becomes Bloodied or Strained", [PLAIN, PACE].every(s => JSON.stringify(s.ends) === JSON.stringify(WOVEN)) && PACE.appliedToUser === true);
const bp = JSON.parse(src("packs/_source/actions/borrowed-pace.action.json")).system, ver = bp.versions[0];
const ids = l => (l ?? []).map(x => x.uuid ?? x).join(" ");
check("Tiers 1 and 2: Borrowed Pace and Pace; Tier 3: none", /effects\.Item\./.test(ids(ver.fx.t1)) && ver.fx.t1.length === 2 && ver.fx.t2.length === 2 && !(ver.fx.t3 ?? []).length && bp.automation === "silver", ver.fx);

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
