// Run with: node tools/tests/run.mjs (or node tools/tests/t583.mjs; build the packs first)
// v0.0.864 (Lucas, 2026-12-19, "Build E4 and E6"; foundry/party1-auto-plan.md section 2): E4, an area on a creature's own squares
// (@Template[...|distance:0|at:self or at:target|one:yes], its [HT]'s damage htdamage:, expire:eoe) for Stonebind Grit, Living Stone and the Fire
// Gate's burning square, with an Art's Mode's own Bloodied / Strained line; E6, a `rolls` rule's lessDamage (Frays of Sleep).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const FA = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const BO = await import(ROOTURL + "module/bonus.mjs");
const TP = await import(ROOTURL + "module/template.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const read = (dir, name, type) => JSON.parse(fs.readFileSync(new URL(`packs/_source/${dir}/${FA.slugOf(name)}.${type}.json`, ROOTURL), "utf8"));

console.log("--- 1. E4: the squares of an area on a creature");
const big = [{ i: 4, j: 4 }, { i: 5, j: 4 }, { i: 4, j: 5 }, { i: 5, j: 5 }];
const own = TP.emanationCells(big, 0);
console.log(`  a Large creature's own squares: ${own.length} | the one nearest a user at (7,4): ${JSON.stringify(TP.nearestCells(big, [{ i: 7, j: 4 }]))} | no user: ${JSON.stringify(TP.nearestCells(big, []))}`);
check("distance 0 is the creature's own squares; one:yes the nearest to the user", own.length === 4 && TP.nearestCells(big, [{ i: 7, j: 4 }])[0].i === 5 && TP.nearestCells(big, [{ i: 7, j: 4 }])[0].j === 4 && TP.nearestCells(big, []).length === 1);
console.log(`  htDamageOf: ${JSON.stringify(TP.htDamageOf("[V] 2 Fi"))} | ${JSON.stringify(TP.htDamageOf("[R] 1d6! co"))} | ${JSON.stringify(TP.htDamageOf("a note"))}`);
check("an [HT]'s damage as the book writes it", TP.htDamageOf("[V] 2 Fi")[0]?.dice === "2" && TP.htDamageOf("[V] 2 Fi")[0].pool === "B" && TP.htDamageOf("[V] 2 Fi")[0].subtype === "Fi" && TP.htDamageOf("[R] 1d6! co")[0].pool === "M" && TP.htDamageOf("[R] 1d6! co")[0].subtype === "Co" && !TP.htDamageOf("a note").length);
const cfg = IN.parseInline("Template", "emanation|distance:0|at:target|one:yes|ht:turn|htdamage:[V] 2 Fi|rounds:1|quick:yes");
const cfgLS = IN.parseInline("Template", "emanation|distance:0|at:self|one:yes|difficult:yes|expire:eoe|quick:yes");
console.log(`  the Fire Gate's: ${JSON.stringify({ at: cfg.at, distance: cfg.distance, one: cfg.one, htDamage: cfg.htDamage, rounds: cfg.rounds })} | Living Stone's: ${JSON.stringify({ at: cfgLS.at, difficult: cfgLS.difficult, expire: cfgLS.expire })}`);
check("the chip's keys are read", cfg.at === "target" && cfg.distance === 0 && cfg.one === true && cfg.htDamage === "[V] 2 Fi" && cfg.rounds === 1 && cfgLS.at === "self" && cfgLS.difficult?.[0] === "walk" && cfgLS.expire === "eoe");
const T = src("module/template.mjs"), A = src("module/areafx.mjs");
check("a quick area keeps its Difficult Terrain; an area on a creature keeps the targets", /difficult: \(cfg\.difficult \?\? \[\]\)\.length > 0/.test(T) && /keepTargets = cfg\.at === "target" \|\| \(onCreature && n === 0\)/.test(T));
check("expire:eoe and timed areas end with the encounter", /eoe: true/.test(T) && /!!r\.getFlag\?\.\(F, "eoe"\) \|\| !!r\.getFlag\?\.\(F, "duration"\)/.test(A));

console.log("--- 2. E4 on the cards");
const sg = read("actions", "Stonebind Grit", "action"), ls = read("actions", "Living Stone", "action"), ebE = read("actions", "Elemental Blast (Earth)", "action"), ebF = read("actions", "Elemental Blast (Fire)", "action");
const tmpl = t => [...String(t ?? "").matchAll(/@Template\[((?:[^\[\]]|\[[^\[\]]*\])*)\]/g)].map(m => m[1]);
console.log(`  Stonebind Grit: ${tmpl(sg.system.versions[0].effects)} | Living Stone: ${tmpl(ls.system.versions[0].effects)}`);
check("Stonebind Grit: the target's square, Difficult Terrain, 2 rounds", /at:target\|one:yes\|difficult:yes\|rounds:2/.test(tmpl(sg.system.versions[0].effects)[0] ?? ""));
check("Living Stone: your square, Difficult Terrain, to the end of the encounter", /distance:0\|at:self\|one:yes\|difficult:yes\|expire:eoe/.test(tmpl(ls.system.versions[0].effects)[0] ?? ""));
const fire = ebF.system.versions[0];
console.log(`  Fire Gate's Critical: ${tmpl(fire.critical)} | its Bloodied line: ${tmpl(ebF.system.stateLines?.bloodied)} | Earth Gate's Bloodied: ${ebE.system.stateLines?.bloodied}`);
check("the Fire Gate's burning square on its Critical and Bloodied line", /at:target\|one:yes\|ht:turn\|htdamage:\[V\] 2 Fi\|rounds:1/.test(tmpl(fire.critical)[0] ?? "") && /^On Tier 3, one square the target occupies becomes @Template/.test(ebF.system.stateLines?.bloodied ?? ""));
check("the Earth Gate keeps its Push on Bloodied", /@Move\[pushed/.test(ebE.system.stateLines?.bloodied ?? ""));
check("a Mode's own line is read by the roll and drawn by the card model", /\.\.\.\(version\.stateLines \?\? \{\}\)/.test(src("module/actions.mjs")) && /v\.stateLines\?\.\[k\]/.test(src("module/cardmodel.mjs")));
check("the Version schema stores it", /stateLines: new ObjectField\(\),\s+\/\/ v0\.0\.864/.test(src("module/data.mjs")));

console.log("--- 3. E6: lessDamage");
const raw = { ruleType: "rolls", whoseRolls: "theirs", when: ["action:trait:strike"], lessDamage: { dice: "1d6" } };
const r = FR.normRule(raw);
console.log(`  sentence: ${FR.plainText(FR.sentence(r, { host: "effect" }))} | summary: ${FR.partSummary(r, "lessDamage")} | issues: ${JSON.stringify(FR.ruleIssues(r))}`);
check("a valid rule; an empty dice is 1d6", !FR.ruleIssues(r).length && FR.normRule({ ...raw, lessDamage: {} }).lessDamage.dice === "1d6");
const lowered = BO.lowerDamage([{ total: 3, pool: "M" }, { total: 5, pool: "B" }], 6);
console.log(`  6 less off 3 + 5: ${JSON.stringify(lowered.map(c => c.total))} | 9 less: ${JSON.stringify(BO.lowerDamage([{ total: 3 }, { total: 5 }], 9).map(c => c.total))}`);
check("the largest first, never below 0", lowered[1].total === 0 && lowered[0].total === 2 && BO.lowerDamage([{ total: 3 }, { total: 5 }], 9).every(c => c.total === 0));
const fr = read("actions", "Frays of Sleep", "action"), f2 = read("effects", "Frays of Sleep (2 rounds)", "effect"), f1 = read("effects", "Frays of Sleep (1 round)", "effect");
const uuidOf = d => `Compendium.twod12.effects.Item.${d._id}`;
check("Frays of Sleep gives 2 rounds on a Tier 1, 1 round on a Tier 2", fr.system.versions[0].fx.t1[0]?.uuid === uuidOf(f2) && fr.system.versions[0].fx.t2[0]?.uuid === uuidOf(f1) && FR.normEnds(f2.system.ends).duration?.rounds === 2 && FR.normEnds(f1.system.ends).duration?.rounds === 1);
const orc = fx => { const a = { id: "Orc", name: "Orc", uuid: "Actor.Orc", type: "npc", effects: fx, items: [], itemTypes: {}, statuses: new Set(), system: { escalation: 0 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] }; return a; };
const applied = d => ({ id: `fx${++seq}`, name: d.name, origin: "Actor.Tirza", disabled: false, statuses: new Set(), flags: { twod12: { rules: RQ.itemRules(d.system), slug: FA.slugOf(d.name) } }, getFlag });
const o = orc([applied(f2)]);
const strike = BO.collectLessDamage(o, new Set(["strike", "weapon", "__action"])), spell = BO.collectLessDamage(o, new Set(["spell", "save", "__action"]));
console.log(`  on a [Strike]: ${JSON.stringify(strike)} | on a Save spell: ${JSON.stringify(spell)} | no Effect: ${JSON.stringify(BO.collectLessDamage(orc([]), new Set(["strike"])))}`);
check("its [Strike] Actions only", strike.length === 1 && strike[0].dice === "1d6" && !spell.length);
check("the damage roll takes it off", /collectLessDamage\(actor, new Set\(f\.igTraits/.test(src("module/actions.mjs")) && /lessComps = lowerDamage\(lessComps, roll\.total\)/.test(src("module/actions.mjs")));

if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
