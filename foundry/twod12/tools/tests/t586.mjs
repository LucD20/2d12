// Run with: node tools/tests/run.mjs (or node tools/tests/t586.mjs; build the packs first)
// v0.0.868 (E14 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "Yes"): a Reaction's trigger may come at more than one moment (`also`, each
// { moment, when }: fxrules.mjs triggerOptions, triggerFor), and Opportunity Attack uses it: an enemy within its Distance (Weapon: the weapon's
// threat, Reach included) would leave a square, or would use Stand.
import * as K from "./t501-corpus.mjs";
K.stubs();
try { globalThis.foundry = { ...(globalThis.foundry ?? {}), data: { ...(globalThis.foundry?.data ?? {}), operators: { ForcedReplacement: { create: v => v } } } }; } catch (e) { /* read-only */ }   // the stored trigger, read as data
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const R = await import(ROOTURL + "module/fxrules.mjs");
const X = await import(ROOTURL + "module/fxlines.mjs");
const FR = await import(ROOTURL + "module/fxreaction.mjs");
const M = await import(ROOTURL + "module/moment.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

const OA = { moment: "movement", when: ["user:enemy"], also: [{ moment: "actionUse", when: ["user:enemy", "action:name:stand"] }] };
console.log("--- 1. The trigger's options");
check("no issue", R.triggerIssues(OA, { kind: "interrupt" }).length === 0, R.triggerIssues(OA, { kind: "interrupt" }));
check("its options: its own first, then also", JSON.stringify(R.triggerOptions(OA).map(o => o.moment)) === '["movement","actionUse"]');
check("the option at a moment", R.triggerFor(OA, "actionUse")?.when?.includes("action:name:stand") && R.triggerFor(OA, "movement")?.when?.length === 1);
check("none at another moment", R.triggerFor(OA, "save") === null && R.triggerFor({ moment: "save" }, "save")?.moment === "save");
check("no moment: no option", R.triggerOptions(null).length === 0 && R.triggerOptions({ when: [] }).length === 0);
const iss = (tr, kind = "interrupt") => R.triggerIssues(tr, { kind }).join(" | ");
check("the same moment twice", /already one of its moments/.test(iss({ moment: "movement", also: [{ moment: "movement" }] })));
check("an alternative's own issues, numbered", /^also 1: "nope" isn't a moment/.test(iss({ moment: "movement", also: [{ moment: "nope" }] })));
check("an Interrupt's alternative must be one", /also 1: an Interrupt can't come before "turnEnd"/.test(iss({ moment: "movement", also: [{ moment: "turnEnd" }] })));
check("also is a list, never empty", /also is a list/.test(iss({ moment: "movement", also: [] })) && /also is a list/.test(iss({ moment: "movement", also: {} })));
check("no also inside an also", /has no also of its own/.test(iss({ moment: "movement", also: [{ moment: "actionUse", also: [{ moment: "save" }] }] })));

console.log("--- 2. Its words");
const s = R.triggerSentence(OA, "interrupt");
check("one sentence, the options joined by or", s === "An enemy would leave a square, or an enemy would use the Stand Action.", s);
check("one named Action names it (no also)", R.triggerSentence({ moment: "actionUse", when: ["user:enemy", "action:name:stand"] }, "interrupt") === "An enemy would use the Stand Action.");
check("a trigger without also reads as before", R.triggerSentence({ moment: "movement", when: ["user:enemy", { atMost: ["user:distance", 1] }] }, "interrupt") === "An enemy adjacent to them would leave a square.", R.triggerSentence({ moment: "movement", when: ["user:enemy", { atMost: ["user:distance", 1] }] }, "interrupt"));

console.log("--- 3. Stored and edited");
check("sparseTrigger keeps also", JSON.stringify(X.sparseTrigger(OA)) === JSON.stringify(OA));
check("an empty alternative list is left out", !("also" in X.sparseTrigger({ moment: "movement", also: [{ moment: "nope" }] })));
const sys = { reaction: true, reactionKind: "interrupt", trigger: OA };
const lst = X.triggerListing(sys);
check("the listing shows the alternative (its or line)", lst.lines.some(l => l.key === "also" && /would use the Stand Action/.test(l.words)), lst.lines.map(l => [l.key, l.words]));
check("+ Add never offers it (the code view writes it)", !X.triggerParts({ reaction: true, trigger: { moment: "movement" } }).offered.some(l => l.key === "also"));
const rm = FR.reactionEdit(sys, { fr: "rmpart", part: "also" }, {}), kept = rm?.["system.trigger"];
check("taking it out keeps the rest of the trigger", kept && JSON.stringify(kept) === JSON.stringify({ moment: "movement", when: ["user:enemy"] }), rm);
const w = FR.reactionEdit(sys, { fr: "moment", f: "trigger.moment", v: "entering" }, {})?.["system.trigger"];
check("another moment keeps its also", !w || JSON.stringify(w.also) === JSON.stringify(OA.also), w);
const code = (await import(ROOTURL + "module/fxcode.mjs")).triggerToCode(OA);
check("the code view writes it", /"also": \[/.test(code) && /action:name:stand/.test(code), code);

console.log("--- 4. Read at each moment");
const mom = src("module/moment.mjs");
check("collectTriggered reads its option at the moment", /const tr = triggerFor\(item\.system\?\.trigger, e\.moment\)/.test(mom) && !/tr\.moment !== e\.moment/.test(mom));
check("effectGain, the mark's fall and the squares of a movement read it too", /triggerFor\(it\.system\.trigger, "effectGain"\)/.test(mom) && /triggerFor\(i\.system\?\.trigger, "stateChange"\)/.test(mom) && /triggerFor\(r\.item\.system\?\.trigger, r\.moment\)/.test(mom));
check("a square of a movement holds only within its Distance", /function squareHolds[\s\S]{0,500}distanceReach\(r\.item, r\.actor\)/.test(mom));
check("Weapon on a [Melee] Action: its threat, Reach 2 included", M.distanceReach({ system: { distance: "Weapon", traits: ["melee"] } }, {}, { threat: () => ({ min: 0, max: 2 }) })?.max === 2);

console.log("--- 5. Opportunity Attack");
const pk = fs.readdirSync(new URL("packs/_source/", ROOTURL)).flatMap(d => { try { return fs.readdirSync(new URL(`packs/_source/${d}/`, ROOTURL)).map(f => `packs/_source/${d}/${f}`); } catch (e) { return []; } });
const oa = pk.map(f => { try { return JSON.parse(src(f)); } catch (e) { return null; } }).find(d => d?.name === "Opportunity Attack" && d?.system?.trigger);
check("its trigger: movement alone (v0.1.31: the card lost Stand)", oa && JSON.stringify(oa.system.trigger) === JSON.stringify({ moment: OA.moment, when: OA.when }), oa?.system?.trigger);
check("no adjacent-only term (its Distance, Weapon, says how far)", oa && !JSON.stringify(oa.system.trigger).includes("user:distance") && /^weapon$/i.test(oa.system.distance));
check("Gold", oa?.system?.automation === "gold");
check("Stand's slug is stand", (await import(ROOTURL + "module/facts.mjs")).actionSlugOf({ flags: { twod12: { basic: "stand" } } }) === "stand");

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
