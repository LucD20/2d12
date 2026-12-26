// Run with: node tools/tests/run.mjs (or node tools/tests/t587.mjs; build the packs first)
// v0.0.869 (E15 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: "Yes"): the cover a creature gives when it is in the way (book, Chapter 3:
// Low) can be more: `{ ruleType: "stats", stat: "coverGiven", coverLevel }` (fxrules.mjs normRule, words, editor), read by rulequery.mjs
// coverGivenBy and by cover.mjs (an attacker's line and an area's point). Heat Haze (Smoke): Medium while the Fire Gate is active.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const FL = await import(ROOTURL + "module/fxlines.mjs");
const CV = await import(ROOTURL + "module/cover.mjs");

let fails = 0, seq = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- 1. The rule");
const r = FR.normRule({ ruleType: "stats", stat: "coverGiven", coverLevel: "medium", amount: 3 });
check("kept, with no amount", r.stat === "coverGiven" && r.coverLevel === "medium" && r.amount === undefined, r);
check("an unknown level is Medium", FR.normRule({ ruleType: "stats", stat: "coverGiven", coverLevel: "total" }).coverLevel === "medium");
check("another stat has no coverLevel", FR.normRule({ ruleType: "stats", stat: "guard", amount: 2, coverLevel: "high" }).coverLevel === undefined);
check("no issue", !FR.ruleIssues(r).length, FR.ruleIssues(r));
const sent = FR.plainText(FR.sentence(r)), lab = FR.ruleLabel(r);
console.log(`  "${sent}" | "${lab}"`);
check("its sentence and label", /^They give Medium cover \(instead of Low cover\) to the creatures behind them/.test(sent) && lab === "Gives Medium cover", [sent, lab]);
check("the editor: its line and control", /L\("coverLevel", "gives"/.test(src("module/fxlines.mjs")) && /coverLevel: r => seg\("coverLevel"/.test(src("module/fxsheet.mjs")) && /\["coverGiven", "Cover Given"\]/.test(src("module/fxsheet.mjs")));

console.log("--- 2. Read");
const feat = rules => ({ id: `ft${++seq}`, type: "feature", name: `F${seq}`, system: { rules: rules.map(x => FR.normRule(x)) }, flags: {}, getFlag });
const creature = (name, items = []) => { const itemTypes = {}; for (const i of items) (itemTypes[i.type] ??= []).push(i); return { id: name, name, uuid: `Actor.${name}`, type: "npc", effects: [], items, itemTypes, statuses: new Set(), system: { escalation: 0 }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] }; };
check("a creature gives Low (1)", RQ.coverGivenBy(creature("Plain")) === 1 && RQ.coverGivenBy(null) === 1);
check("a coverGiven rule: its level", RQ.coverGivenBy(creature("Hazy", [feat([{ ruleType: "stats", stat: "coverGiven", coverLevel: "medium" }])])) === 2);
check("the highest of several", RQ.coverGivenBy(creature("Both", [feat([{ ruleType: "stats", stat: "coverGiven", coverLevel: "medium" }, { ruleType: "stats", stat: "coverGiven", coverLevel: "high" }])])) === 3);
check("its when not met (no Fire Gate): Low", RQ.coverGivenBy(creature("NoGate", [feat([{ ruleType: "stats", stat: "coverGiven", coverLevel: "medium", when: ["self:effect:fire-gate"] }])])) === 1);
const of = a => a?.lv ?? 1;
check("cover.mjs givenBy: Low, or the most a creature in the way gives", CV.givenBy([{ actor: {} }], of) === 1 && CV.givenBy([{ actor: { lv: 2 } }, { actor: {} }], of) === 2);
const cv = src("module/cover.mjs");
check("an attacker's line and an area's point both read it", (cv.match(/inWay \? givenBy\(blockers\) : 0/g) ?? []).length === 2 && !/inWay \? 1 : 0/.test(cv));

console.log("--- 3. Heat Haze");
const fx = JSON.parse(src("packs/_source/effects/heat-haze-smoke.effect.json"));
check("Heat Haze (Smoke): Medium while the Fire Gate is active, to the end of the encounter", JSON.stringify(fx.system.rules.map(({ id, ...x }) => x)) === JSON.stringify([{ ruleType: "stats", stat: "coverGiven", coverLevel: "medium", when: ["self:effect:fire-gate"] }]) && fx.system.ends?.duration?.until === "endOfEncounter", fx.system);
check("the Fire Gate's slug is fire-gate", fs.existsSync(new URL("packs/_source/effects/fire-gate.effect.json", ROOTURL)));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
