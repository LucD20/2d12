// Run with: node tools/tests/run.mjs (or node tools/tests/t581.mjs; build the packs first)
// v0.0.862 (automating Party 1, book/playtest-drafts/party-1.md): Channel Elements' two Modes give the Gates (one at a time: their exclusiveGroup;
// its 0 AP use at the start of an encounter: Judge's grant); Elemental Blast's Gates are Modes with their own Distance; a cost that adds Surge is
// each Version's Surge (Frays of Sleep); an Action's own rule holds on the Cover check (coverIgnored's name: Mind Needle ignores Low Cover);
// Opportunity Attack and Living Stone are offered (their triggers read); Stonebind Grit's Steadiness penalty is its value.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const AU = await import(ROOTURL + "module/automation.mjs");
const DF = await import(ROOTURL + "module/defense.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const read = (dir, name, type) => JSON.parse(fs.readFileSync(new URL(`packs/_source/${dir}/${FA.slugOf(name)}.${type}.json`, ROOTURL), "utf8"));
const uuidOf = (dir, doc) => `Compendium.twod12.${dir}.Item.${doc._id}`;

console.log("--- 1. Channel Elements: a Mode for each Gate, asked at the start of an encounter for 0 AP");
const ce = read("actions", "Channel Elements", "action"), earth = read("effects", "Living Stone (Earth Gate)", "effect"), fire = read("effects", "Fire Gate", "effect");
const modes = ce.system.versions.map(v => [v.mode, v.fx?.all?.[0]?.uuid]);
console.log(`  Modes: ${modes.map(m => m[0]).join(", ")} | grant: ${JSON.stringify(RQ.itemRules(ce.system))}`);
check("its Modes give the Earth Gate and the Fire Gate", modes[0][0] === "Earth Gate" && modes[0][1] === uuidOf("effects", earth) && modes[1][0] === "Fire Gate" && modes[1][1] === uuidOf("effects", fire));
const g = RQ.itemRules(ce.system)[0];
check("Judge's grant: itself at encounterStart, 0 AP", g?.does === "offersAction" && g.moment === "encounterStart" && g.apCost === 0 && g.action?.name === "Channel Elements");
const again = e => FR.normIfAppliedAgain(e.system.ifAppliedAgain ?? {});
check("the two Gates share one exclusiveGroup, at most 1", again(earth).exclusiveGroup === "kineticist-gate" && again(fire).exclusiveGroup === "kineticist-gate" && (again(earth).exclusiveGroupMax ?? 1) === 1 && (again(fire).exclusiveGroupMax ?? 1) === 1);
check("the Earth Gate no longer ends on any use of Channel Elements", !FR.normEnds(earth.system.ends).theyUseAction);

console.log("--- 2. Elemental Blast: one card per Gate, locked to its active Gate");
const ebE = read("actions", "Elemental Blast (Earth)", "action"), ebF = read("actions", "Elemental Blast (Fire)", "action");
console.log(`  Earth: ${ebE.system.distance} [${ebE.system.traits.join(", ")}] | req: ${ebE.system.requirements} | rules: ${JSON.stringify(RQ.itemRules(ebE.system))}`);
console.log(`  Fire: ${ebF.system.distance} [${ebF.system.traits.join(", ")}] | req: ${ebF.system.requirements} | rules: ${JSON.stringify(RQ.itemRules(ebF.system))}`);
check("Earth 3 sq. (Earth Gate lock), Fire [Ranged] 4 / 8 / 12 (Fire Gate lock)", ebE.system.distance === "3" && ebE.system.requirements === "Your Earth Gate is active."
  && RQ.itemRules(ebE.system).some(r => r.ruleType === "limits" && r.blocksActions && r.when.includes("action:name:elemental-blast-earth"))
  && ebF.system.distance === "4 / 8 / 12 sq." && ebF.system.traits.includes("ranged") && ebF.system.requirements === "Your Fire Gate is active."
  && RQ.itemRules(ebF.system).some(r => r.ruleType === "limits" && r.blocksActions && r.when.includes("action:name:elemental-blast-fire")));

console.log("--- 3. A cost that adds Surge");
const fr = read("actions", "Frays of Sleep", "action"), fb = read("actions", "Fire Bolt", "action");
check("Frays of Sleep's Version spends 1 Surge; Fire Bolt none", fr.system.versions.every(v => v.surge === 1) && fb.system.versions.every(v => !v.surge));
check("the Version schema stores it", /surge: int\(0, 0\),\s+\/\/ v0\.0\.862/.test(fs.readFileSync(new URL("module/data.mjs", ROOTURL), "utf8")));

console.log("--- 4. Mind Needle's own rule on the Cover check");
const mn = read("actions", "Mind Needle", "action");
const tirza = { id: "Tirza", name: "Tirza", uuid: "Actor.Tirza", type: "character", effects: [], statuses: new Set(), system: { escalation: 0 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [],
  items: [{ id: "mn", type: "action", name: mn.name, system: mn.system, flags: {}, getFlag: () => undefined }] };
tirza.itemTypes = { action: tirza.items };
const traits = new Set(mn.system.traits);
const own = AU.coverIgnored(tirza, "low", traits, null, "mind-needle"), other = AU.coverIgnored(tirza, "low", traits, null, "fire-bolt"), med = AU.coverIgnored(tirza, "medium", traits, null, "mind-needle");
console.log(`  Mind Needle vs Low: ${JSON.stringify(own)} | another Action vs Low: ${JSON.stringify(other)} | Mind Needle vs Medium: ${JSON.stringify(med)}`);
check("Mind Needle ignores Low Cover, only on its own roll, not Medium", own.length === 1 && !other.length && !med.length);

console.log("--- 5. Opportunity Attack and Living Stone are offered");
for (const n of ["Opportunity Attack", "Living Stone"]) {
  const a = read("actions", n, "action"), iss = FR.triggerIssues(a.system.trigger, { kind: a.system.reactionKind });
  console.log(`  ${n}: ${a.system.reactionKind} on ${a.system.trigger?.moment}, used on ${a.system.reactsTo} | issues: ${JSON.stringify(iss)}`);
  check(`${n}: an Interrupt whose trigger reads`, a.system.reaction && a.system.reactionKind === "interrupt" && !!a.system.trigger?.moment && !iss.length);
}

console.log("--- 6. Stonebind Grit's Steadiness");
const sg = read("effects", "Stonebind Grit (2 rounds)", "effect");
const grit = v => ({ id: `fx${++seq}`, name: sg.name, origin: "Actor.Ragde", disabled: false, statuses: new Set(), flags: { twod12: { rules: RQ.itemRules(sg.system), value: v, slug: FA.slugOf(sg.name) } }, getFlag });
const orc = fx => ({ id: "Orc", name: "Orc", uuid: "Actor.Orc", type: "npc", effects: fx, items: [], itemTypes: {}, statuses: new Set(), system: { steadiness: 3, escalation: 0 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] });
const s0 = DF.steadinessOf(orc([])).total, s2 = DF.steadinessOf(orc([grit(2)])).total, s1 = DF.steadinessOf(orc([grit(1)])).total;
console.log(`  Steadiness 3: ${s0} | Stonebind Grit 2: ${s2} | 1: ${s1}`);
check("its value lowers Steadiness", s0 === 3 && s2 === 1 && s1 === 2);

if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
