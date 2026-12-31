// Run with: node tools/tests/run.mjs (or node tools/tests/t407.mjs)
// v0.0.631 (playtest 25's fixes): a movement costs whole squares on a grid (B1), Judge takes only an enemy (B5), the log's lines (B6), Hide's Tier 3
// Bane as an Effect (I1), Shake Off's Save opened on use (I2), the re-Judge asked in the Situational tab (I3), Cinder Stride on Kaela (I5).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG ??= {}; globalThis.Combat ??= class {};
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: c => c, DialogV2: {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const M = await import(ROOTURL + "module/move.mjs");
console.log("B1 whole squares on a grid:", [5.74, 0.26, 6, 2.5, 0].map(n => M.wholeCost(n, true)).join(" "), "| gridless as measured:", M.wholeCost(5.74, false));
const ES = await import(ROOTURL + "module/encstart.mjs");
console.log("I3 the question's tag:", ES.startPickText("Judge", ES.DOWN_TAG).replace(/<[^>]+>/g, ""), "| the start's:", ES.startPickText("Judge").replace(/<[^>]+>/g, ""));
console.log("I3 only enemies offered:", ES.startPickOptions({ disp: 1 }, [{ id: "a", name: "Sylwen", disp: 1 }, { id: "b", name: "Orc", disp: -1 }]).map(o => o.label).join(","));
const act = src("module/actions.mjs");
console.log("B5 Judge's pick and target take only an enemy:", act.includes("const enemyOnly = /\\benem(y|ies)\\b/i.test(String(it.targets ?? \"\")) && !!selfTok;") && act.includes("[...game.user.targets].find(markOk)") && act.includes("!t.document?.hidden && markOk(t));"));
console.log("B6 the marked creature is the log line's target:", act.includes("await setQuarry(actor, markTok, it.markKind ?? \"\"); await logMark(markTok);"));
const EL = src("module/enclog.mjs");
console.log("B6 a drag that spent 2 AP says so:", EL.includes("${d.ap > 1 ? ` (${d.ap}A)` : \"\"}") && src("module/move.mjs").includes("cost, setupLogName, logVs, useEvade ? 0 : apSpent, sqs)"));
console.log("B6 a Lingering's tick is logged in the turn that ended:", src("module/conditions.mjs").includes("await bleedAtTurnEnd(ended.actor, { logAt });") && src("module/ccdamage.mjs").includes("at: s.logAt ?? null"));
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
console.log("I1 Hide's Tier 3 chip:", BASIC_ACTIONS.hide.versions[0].x3.match(/@Condition\[[^\]]*\]/)?.[0], "| no card name in hide.mjs:", !src("module/hide.mjs").includes("Hide (Tier 3)"));
const effects = fs.readdirSync(ROOT + "packs/_source/effects").map(f => JSON.parse(fs.readFileSync(ROOT + "packs/_source/effects/" + f, "utf8")));
const FXR = await import(ROOTURL + "module/fxrules.mjs");   // v0.0.738: the packs store rules and Ends sparse
const ht0 = effects.find(d => d.name === "Hide (Tier 3)"), ht = ht0 && { ...ht0, system: { ...ht0.system, rules: ht0.system.rules.map(FXR.normRule), ends: FXR.normEnds(ht0.system.ends) } };
console.log("I1 the Effect:", ht ? JSON.stringify(ht.system.rules.map(r => ({ ruleType: r.ruleType, whoseRolls: r.whoseRolls, when: r.when, banes: r.boonsAndBanes?.banes }))) : "missing", "| ends:", ht?.system.ends.duration?.until, ht?.system.ends.duration?.rounds);
console.log("I2 Shake Off's Save runs on use:", BASIC_ACTIONS.shakeOff.versions[0].effects.includes("@ShakeOff[save|onuse]{Save}"), "| actions.mjs runs onuse chips:", act.includes("/\\|\\s*onuse\\s*(?:\\||\\])/i.test(c)"));
console.log("I3 went Down asks in the tab:", src("module/automation.mjs").includes("await askAtStart(game.combat, asked, { when: when === \"turn\" ? \"turn\" : \"state\", why: opts.said ?? \"\" })") && src("module/moment.mjs").includes("export async function markedDownMoment("));
const kaela = JSON.parse(fs.readFileSync(ROOT + "packs/_source/pcs/" + fs.readdirSync(ROOT + "packs/_source/pcs").find(f => f === "kaela-level-1.pc.json"), "utf8"));
console.log("I5 Kaela's spells:", kaela.items.filter(i => ["Fire Bolt", "Burning Ground", "Cinder Stride"].includes(i.name)).map(i => i.name).join(", "));
