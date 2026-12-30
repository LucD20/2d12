// Run with: node tools/tests/run.mjs (or node tools/tests/t632.mjs; build the packs first)
// v0.0.942: the fixes of Lucas's report on v0.0.923 (13 fails): the Spells tab's labels, the Build tab's drag, a sheet's theme, the Mode card's
// first click, the Witch's seal, Crooked Step's Tier 3 on the second Advance, Borrowed Pace's Hindered, Exhausted in the Speed breakdown.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const mod = f => import(`${ROOTURL}module/${f}.mjs`);
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const packItem = (pack, name) => { const dir = new URL(`packs/_source/${pack}/`, ROOTURL); for (const f of fs.readdirSync(dir)) { const d = JSON.parse(fs.readFileSync(new URL(f, dir), "utf8")); if (d.name === name && d.system) return d; } throw new Error(`no ${name}`); };
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra)?.slice(0, 400)}` : ""}`); };

console.log("--- the Build tab's order");
const OL = await mod("outline");
check("down onto the next row: after it", OL.movedOnto(["a", "b", "c"], "a", "b").join() === "b,a,c");
check("up onto a row: before it", OL.movedOnto(["a", "b", "c"], "c", "a").join() === "c,a,b");
check("down to the last", OL.movedOnto(["a", "b", "c"], "a", "c").join() === "b,c,a");
check("a row not listed yet goes before the target", OL.movedOnto(["a", "b"], "z", "b").join() === "a,z,b");
check("the saved order first, the rest as they were", OL.byOrder(["c", "a"])([{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }]).map(x => x.id).join() === "c,a,b,d");
check("no saved order: unchanged", OL.byOrder(undefined)([{ id: "b" }, { id: "a" }]).map(x => x.id).join() === "b,a");
const built = ids => OL.buildOutline({ level: 1, levels: [{ sections: [{ id: "s", kind: "items", mode: "granted", title: "Techniques" }] }], items: OL.byOrder(ids)(["fl", "ls"].map(id => ({ id, type: "action", flags: { classLevel: 1, classSection: "s" }, row: { id } }))) });
const order = ids => [...JSON.stringify(built(ids).levels).matchAll(/"id":"(fl|ls)"/g)].map(m => m[1]).join();
check("the outline draws its rows in that order", order([]) === "fl,ls" && order(["ls", "fl"]) === "ls,fl", [order([]), order(["ls", "fl"])]);
check("the sheet passes it", /inOrder = byOrder\(a\.getFlag\(F, "featureOrder"\)\)/.test(src("module/pcsheet.mjs")));

console.log("--- the Spells tab");
const tpl = src("templates/actor-sheet-pc.hbs"), css = src("styles/actor-sheets.css");
const tab = tpl.slice(tpl.indexOf('data-tab="spells"'), tpl.indexOf('data-tab="effects"'));
check("its labels and cells use the stylesheet's classes", (tab.match(/<span class="k">/g) ?? []).length === 3 && tab.includes('sp-rcell {{#if open}}open{{else}}dim{{/if}}') && !/sp-s[clv]\b|sp-r[nv]\b/.test(tab) && css.includes(".sp-sum .k"));
check("no count on the tab, no second \"DC\"", src("module/pcsheet.mjs").includes('["spells", "Spells"],') && /powerDc: String\(.*replace\(\/\^DC/.test(src("module/pcsheet.mjs")));

console.log("--- a sheet's theme");
const TH = await mod("theme"), get = game.settings.get, kept = v => { game.settings.get = (s, k) => (k === "sheetThemes" ? v : get.call(game.settings, s, k)); };
const app = { options: { theme: "light" }, document: { uuid: "Actor.x", getFlag: () => undefined } };
const scheme = () => TH.sheetSchemeOf({ docTheme: TH.ownSheetTheme(app), applications: "dark" });
kept({ defaults: { Actor: { character: "light" } }, documents: {} }); check("every character's default is Light: the sheet follows Foundry's Dark", scheme() === "dark");
kept({ defaults: { Actor: { character: "dark" } }, documents: { "Actor.x": "light" } }); check("the sheet's own Light is kept", scheme() === "light");
kept(undefined); check("no such setting: the older readers", scheme() === "light");
game.settings.get = get;

console.log("--- the Mode card");
check("the press is watched from the start", /^import "\.\/artcard\.mjs";/m.test(src("module/twod12.mjs")));

console.log("--- the Witch");
check("no seal on the Witch herself", /w\.uuid === doc\.actor\?\.uuid/.test(src("module/mark.mjs")));
const x1 = JSON.stringify(packItem("actions", "Borrowed Pace").system.versions);
check("Borrowed Pace's Tier 1 gives no Condition by itself", x1.includes("makes you Hindered") && !/@Condition\[/.test(x1), x1);

console.log("--- Speed");
const SM = await mod("speedmods"), SB = await mod("statbreak"), MP = await mod("movepay");
const stumble = packItem("effects", "Crooked Step (Stumble)");
const fx = inProgress => ({ id: "st", name: "Crooked Step (Stumble)", disabled: false, active: true, statuses: new Set(), flags: { twod12: { rules: stumble.system.rules, ends: { ...stumble.system.ends, theyUseAction: { ...stumble.system.ends.theyUseAction, ...(inProgress ? { inProgress } : {}) } } } }, getFlag(s, k) { return this.flags[s]?.[k]; } });
const speeds = on => { const a = { id: "A", uuid: "Actor.A", type: "npc", name: "Ash Acolyte", system: { speed: 5, moveSpeed: 5, speedMinus: 0 }, items: [], itemTypes: {}, statuses: new Set(), effects: [fx(on)], flags: {}, getFlag: () => undefined }; return [SM.basicSpeed(a, "advance"), SM.basicSpeed(a, "advance", { newAction: true })]; };
check("before its first Move: 1 less Speed for it", speeds(false).join() === "4,4", speeds(false));
check("once that Move is under way: the next Advance has its full Speed", speeds(true).join() === "4,5", speeds(true));
const s1 = MP.spendState({ freeMove: 4 }, { cost: 4, walk: 5, whole: 4 }), s2 = MP.spendState({ moveLeft: 0 }, { cost: 5, walk: 5, whole: 4 });
check("the first Move's 4 squares are free, the second Advance's 5 cost 1 AP", s1.spent === 0 && s2.spent === 1 && s2.next.moveLeft === 0, [s1, s2]);
check("a whole Advance in progress still moves 1 square", MP.payMove({ need: 2, free: 1, walk: 2, whole: 1, oneSquare: true }).floor === true);
const B = await mod("bonus"), withFx = (list, speed = 5) => ({ id: "A", uuid: "Actor.A", type: "npc", name: "Ash Acolyte", system: { speed, moveSpeed: speed, speedMinus: 0 }, items: [], itemTypes: {}, statuses: new Set(), effects: list, flags: {}, getFlag: () => undefined });
const three = a => { const o = { newAction: true }; return { walk: SM.basicSpeed(a, "advance", o), whole: SM.basicSpeed(a, "advance"), later: SM.basicSpeed(a, "advance", { ...o, without: B.endedByUse(a, new Set(["move"])) }) }; };
const lasting = { ...fx(false), id: "sl", name: "Slower" }; lasting.flags = { twod12: { rules: [{ ruleType: "stats", stat: "speed", amount: -1, countsAs: "bonus" }], ends: { duration: { until: "rounds", rounds: 2 } } } };
const pay = (a, cost, st = {}) => { const r = MP.spendState(st, { cost, ...three(a) }); return `${r.spent} AP, ${r.next.moveLeft} left, ${r.bought} bought`; };
check("one drag of 9 as the first Move (v0.0.943): 4, then 5: 2 AP", pay(withFx([fx(false)]), 9) === "2 AP, 0 left, 9 bought", pay(withFx([fx(false)]), 9));
check("of 14: 4, 5, 5: 3 AP; of 10: 3 AP and 4 left", pay(withFx([fx(false)]), 14) === "3 AP, 0 left, 14 bought" && pay(withFx([fx(false)]), 10) === "3 AP, 4 left, 14 bought", [pay(withFx([fx(false)]), 14), pay(withFx([fx(false)]), 10)]);
check("after its first Move: 5 and 5", pay(withFx([fx(true)]), 10) === "2 AP, 0 left, 10 bought");
check("a Speed penalty that lasts counts for every Advance", pay(withFx([lasting]), 8) === "2 AP, 0 left, 8 bought", pay(withFx([lasting]), 8));
check("no Effect: as before", pay(withFx([]), 10) === "2 AP, 0 left, 10 bought" && MP.payMove({ need: 10, walk: 5 }).spent === 2);
check("the payment, the check before the drag and the banner read them", (src("module/move.mjs").match(/\.\.\.(speeds|advanceSpeeds\(c\)), oneSquare/g) ?? []).length === 2 && !/walk \* spent/.test(src("module/move.mjs")));
const orc = { uuid: "Actor.o", type: "npc", system: { speed: 5, moveSpeed: 4, exhausted: 0, exhaustedNow: 1, armorDC: 12, wardDC: 11 }, items: [], itemTypes: {}, effects: [], statuses: new Set(), flags: {}, getFlag: () => undefined };
const rows = SB.statBreakdowns(orc).speed.rows;
check("an NPC's Exhausted is in the Speed breakdown", rows.some(r => r.label === "Exhausted" && r.val === -1), rows);

console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
