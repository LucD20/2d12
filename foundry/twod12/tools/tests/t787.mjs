// Run with: node tools/tests/run.mjs t787
// The audit of 2026-12-27, Effects that did more than their cards: F2-001 Almain Rivet, F2-003 Living Stone and F2-004 Blood for Blood (the Action's
// own damage only), F2-006 Light Step (Advances only), F2-007 Take Aim (the far range only), F2-009 plain bonuses inside the limit of 4.
import { magicKit, check, done, aim, use } from "./checklist/_c-magic.mjs";
const K = await magicKit(); (await K.mod("mapfacts")).registerMapFacts();
const E = await K.mod("effects"), AU = await K.mod("automation"), D = await K.mod("distance"), CR = await K.mod("condrules"), M = await K.mod("move"), MO = await K.mod("moment"), MS = await K.mod("movestate"), R = await K.mod("fxrules"), RQ = await K.mod("rulequery");
const sylwen = K.actor("Sylwen (level 1)"), tobin = K.actor("Tobin (level 1)"), durgan = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), guard = K.actor("Pyre Guard");
K.place(sylwen, 5, 5); K.place(orc, 9, 5); K.place(guard, 10, 6); K.place(tobin, 8, 8); K.place(durgan, 1, 1);
for (const a of [sylwen, orc, guard, tobin, durgan]) { a.token.isOwner = true; a.token.disposition = [orc, guard].includes(a) ? -1 : 1; }
const c = await K.fight(sylwen, orc, guard, tobin, durgan); K.ash.turnOf(sylwen);
const give = async (a, name) => { const item = K.item(name, "effects"); await E.applyEffects([item.uuid], [a.uuid], E.originInfo(a.uuid)); a.prepare(); return [...a.effects].find(e => e.name.startsWith(name)); };
const rulesOf = name => (K.rawItem(name, "effects") ?? K.rawItem(name)).system.rules, set = (...t) => new Set(t);

console.log("--- F2-001 Almain Rivet");
const rivet = rulesOf("Almain Rivet"), says = rivet.map(r => R.plainText(R.sentence(R.normRule(r)))); console.log(says.join(" "));
check("it gives no Bane: it takes the Boon of the flank away", rivet.length === 1 && rivet[0].ignores?.flankingBoon === true && !rivet[0].boonsAndBanes);
{
  const FL = await K.mod("flanking"), W = K.actor("Durgan (level 1)", { name: "Worn" }), o1 = K.actor("Orc Warrior", { name: "O1" }), o2 = K.actor("Orc Warrior", { name: "O2" });
  K.place(W, 20, 20); K.place(o1, 19, 20); K.place(o2, 21, 20);
  const t = a => a.token.object ?? a.token.obj, mod = na => FL.flankingMod(t(o1), t(W), { na, traits: set("melee", "strike") });
  const f = FL.flankingFor(t(o1), t(W)), off = mod(true); check("flanked, for every other rule", f.boons === 1, f.boons);
  check("no Boon, and the line says why", mod(false) === null && off?.match === false && /Almain Rivet: flanking gives no Boon/.test(off.naWhy), off);
  const worn = W.items.find(i => i.name === "Almain Rivet"); await W.deleteEmbeddedDocuments("Item", [worn.id]); W.prepare?.();
  check("without the armor the Boon is there", mod(false)?.boons === 1, mod(false));
}

console.log("--- F2-007 Take Aim");
const band = (sq, less) => AU.rangeBanesLeft(D.rangeBand(sq, "10/20/40"), less), at = less => [10, 20, 40, 41].map(s => band(s, less)).join(" ");
const ig = kind => { const a = { effects: [], items: [], getFlag: () => undefined, statuses: new Set() }; a.effects = [{ id: "x", name: "X", disabled: false, flags: { twod12: { rules: [R.normRule({ id: "r", ruleType: "rolls", whoseRolls: "theirs", ignores: { rangeBanes: kind } })] } } }]; return AU.ignoredBy(a, "rangeBane", set("ranged", "strike")); };
check("no Effect: 0, 1, 2 (and out of range)", at(null) === "0 1 2 0", at(null));
check("far: only the far range's goes", at(ig("far")) === "0 0 2 0", at(ig("far")));
check("one: one goes at any range, as before", at(ig("one")) === "0 0 1 0", at(ig("one")));
check("all: none", at(ig("all")) === "0 0 0 0", at(ig("all")));
check("Take Aim uses it, and its line says so", rulesOf("Take Aim").some(r => r.ignores?.rangeBanes === "far") && /the Bane of the far range/.test(rulesOf("Take Aim").map(r => R.plainText(R.sentence(R.normRule(r)))).join(" ")));

console.log("--- F2-006 Light Step");
const step = await give(sylwen, "Light Step"); console.log(R.plainText(R.sentence(R.normRule(rulesOf("Light Step")[0]))));
check("an Advance triggers no Reactions; a Crawl, a Charge do", !!CR.quietBy(sylwen, true, true) && !CR.quietBy(sylwen, true, false) && !CR.quietBy(sylwen, false, true));
const any = { effects: [{ id: "q", name: "Quiet", disabled: false, flags: { twod12: { rules: [R.normRule({ id: "r", ruleType: "limits", movementTriggersNoReactions: true })] } } }], items: [], getFlag: () => undefined, statuses: new Set() };
check("a rule that names no Action covers every movement, as before", !!CR.quietBy(any, true) && !!CR.quietBy(any, true, false) && !CR.quietBy(any, false));
check("what is an Advance", MS.isAdvance({}) && MS.isAdvance({ freeMove: 3 }) && MS.isAdvance({ moveLeft: 2 }) && !MS.isAdvance({ evadeMove: 1 }) && !MS.isAdvance({ freeMove: 1, ignoreTerrain: "dt" }) && !MS.isAdvance({ charge: {} }));
const cb = c.combatants.find(x => x.actor === sylwen) ?? null, free = () => M.moverOf(sylwen.token, cb).ignoreDt, flags = async f => { for (const [k, v] of Object.entries({ evadeMove: 0, freeMove: 0, ignoreTerrain: null, charge: null, ...f })) await cb.setFlag("twod12", k, v); };
await flags({}); check("a drag (an Advance) ignores Difficult Terrain", free());
await flags({ freeMove: 3 }); check("so does an Advance inside another Action", free());
await flags({ evadeMove: 2 }); check("an Evade doesn't", !free());
await flags({ charge: { min: 3 } }); check("a Charge doesn't", !free());
await flags({});
MO.registerMomentHooks(); const wait = ms => new Promise(r => setTimeout(r, ms)), rows = () => K.messages.map(m => m.getFlag?.("twod12", "rx")).filter(Boolean).flatMap(x => x.rows).filter(r => r.itemName === "Not One Step").length;
/** Sylwen leaves a square beside the Pyre Guard, through Foundry's two hooks: is Not One Step offered? */
const leave = async (f, op = {}) => {
  await flags(f); await K.round(c, c.round + 1); K.ash.turnOf(sylwen); const n = rows(), doc = sylwen.token, from = { x: 900, y: 600 }, to = { x: 900, y: 500 }, mv = { id: "m", method: "dragging", origin: from, destination: to, passed: { waypoints: [to] }, pending: { waypoints: [] } };
  await doc.update(from, { twod12Move: "undo" }); await wait(40); await flags(f); Hooks.callAll("preMoveToken", doc, mv, op); Object.assign(doc, to); Hooks.callAll("moveToken", doc, mv, op); await wait(150); return rows() - n;
};
const lit = [await leave({}), await leave({ freeMove: 3 }), await leave({ freeMove: 3, ignoreTerrain: "dt" }), await leave({ freeMove: 5 }, { twod12Move: "own", twod12Charge: true })];
check("Reactions to its movement: none to an Advance (dragged, or inside an Action), one to a Crawl and to a Charge", lit.join() === "0,0,1,1", lit);
await step.delete?.(); sylwen.prepare();
const dark = await leave({}); check("without Light Step the Advance triggers it", dark === 1, dark); await flags({});

console.log("--- F2-003, F2-004: the Action's own damage only");
const offered = async (who, name, by, traits, direct) => { const it = K.own(who, name, "action"), w = it.system.trigger.when; return { w, r: (await MO.collectTriggered({ moment: "damage", point: "any", user: { actor: by, token: by.token.object, at: by.token.object }, targets: [{ actor: who, token: who.token.object, at: who.token.object }], source: { traits, direct }, damage: { pools: new Set(["vigor"]), pool: new Set(["vigor"]) }, filter: new Set([`${who.uuid}|${it.id}`]) })) }; };
const names = o => [...o.r.rows, ...o.r.blocked].length;
await durgan.createEmbeddedDocuments("Item", [JSON.parse(JSON.stringify(K.rawItem("Living Stone", "actions") ?? K.rawItem("Living Stone")))]); await give(durgan, "Living Stone (Earth Gate)"); await durgan.token.update({ x: 900, y: 600 }, { twod12Move: "undo" });
const ls = [names(await offered(durgan, "Living Stone", orc, ["strike"], true)), names(await offered(durgan, "Living Stone", orc, ["strike"], false))];
check("Living Stone: a [Strike] offers it, its Lingering doesn't", ls.join() === "1,0", ls);
await orc.update({ "system.damage.bodyLethal": orc.system.bdt }); orc.prepare();
const bb = [names(await offered(orc, "Blood for Blood", durgan, ["strike"], true)), names(await offered(orc, "Blood for Blood", durgan, ["strike"], false))];
check("Blood for Blood: a blow offers it, a Lingering doesn't", bb.join() === "1,0", bb);

console.log("--- F2-009: bonuses");
for (const n of ["Living Stone (Earth Gate)", "Field Harness"]) check(`${n}: plain bonuses`, rulesOf(n).filter(r => r.ruleType === "stats").every(r => r.countsAs === "bonus" && !r.named));
done();
