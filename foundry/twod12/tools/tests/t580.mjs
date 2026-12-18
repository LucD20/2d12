// Run with: node tools/tests/run.mjs (or node tools/tests/t580.mjs)
// v0.0.858 (Lucas, 2026-12-18: "enhance the log a bit to be able to price Actions more clearly, with their properties and traits"): an Action's
// log line keeps its card (traits, Frequency, the weapon with its properties, Technique); a damage line keeps the Action line it came from, the
// Guard it ignored and its named parts (Vicious, a Talent's bonus); the analysis gets an Actions table (uses, AP, tiers, damage a use and an AP)
// and the JSON its rows (enclog.mjs actionCard, weaponWords, actionStats, cardCell; read over fights by book/ruler/sim/logreader.mjs).
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const L = await import(ROOTURL + "module/enclog.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- 1. The card the log keeps");
const pick = { name: "Greatpick", system: { traits: new Set(["melee", "twoHanded", "puncture", "vicious"]), puncture: { amount: 3, material: "mail" } } };
const ww = L.weaponWords(pick);
check("the weapon in words, its properties as the sheet names them", /^Greatpick: /.test(ww) && /Puncture 3 \(Mail\)/.test(ww) && /Vicious/.test(ww), ww);
check("a weapon with no property is its name", L.weaponWords({ name: "Rock", system: { traits: [] } }) === "Rock");
check("no weapon, no words", L.weaponWords(null) === "");
const swing = { name: "Swing", system: { traits: new Set(["melee", "strike", "weapon", "__hidden"]), category: "Weapon Technique" } };
const c = L.actionCard(swing, { weapon: pick });
check("the card: traits in words, sorted, no marker", Array.isArray(c.traits) && c.traits.length >= 2 && c.traits.every(t => !t.startsWith("__")) && c.traits.join() === [...c.traits].sort().join(), c);
check("the card: the weapon and the Technique", c.weapon === ww && c.tech === true, c);
check("the card: the use's traits win over the card's", L.actionCard(swing, { traits: ["ranged"] }).traits.length === 1);
check("the card: a Reaction says so", L.actionCard({ name: "Parry", system: { reaction: true, traits: [] } }).freq === "Reaction");
check("the card in one cell", /^\[.*\] · .*Technique · Greatpick: /.test(L.cardCell(c)) && L.cardCell(null) === "—", L.cardCell(c));

console.log("--- 2. The damage line: its Action, the Guard it ignored");
const dmgText = d => L.lineText({ k: "dmg", who: { name: "Orc" }, d: { text: "6 [V]", n: 6, ...d } });
check("ignored all Guard", / \(ignored all Guard\)$/.test(dmgText({ ig: "all" })));
check("ignored 3 Guard", / \(ignored 3 Guard\)$/.test(dmgText({ ig: 3 })));
check("ignored none: nothing", !/ignored/.test(dmgText({ ig: 0 })));

console.log("--- 3. The Actions table");
const K1 = { id: "k", name: "Kaela" }, O = { id: "o", name: "Orc" }, A = { id: "a", name: "Aveline" };
const creatures = [{ id: "k", name: "Kaela", side: "pc" }, { id: "o", name: "Orc", side: "npc" }, { id: "a", name: "Aveline", side: "pc" }];
const log = [
  { id: "l1", r: 1, k: "act", who: K1, d: { name: "Swing", ap: 2, card: c, tg: [{ ...O, tier: 3, crit: true }] } },
  { id: "l2", r: 1, k: "dmg", who: O, d: { act: "l1", n: 9, raw: 9, text: "9 [V]", ig: 3, named: [{ name: "Vicious", n: 4 }] } },
  { id: "l3", r: 2, k: "act", who: K1, d: { name: "Swing", ap: 2, card: c, tg: [{ ...O, tier: 1 }] } },
  { id: "l4", r: 2, k: "act", who: K1, d: { name: "Swing", ap: 2, card: c, tg: [{ ...O, tier: 2 }] } },
  { id: "l5", r: 2, k: "dmg", who: O, d: { act: "l4", n: 3, raw: 5, text: "3 [V]", ig: "all" } },
  { id: "l6", r: 2, k: "act", who: K1, d: { name: "Swing", ap: 2, card: c, tg: [{ ...O, tier: 3 }] }, off: true },
  { id: "l7", r: 2, k: "dmg", who: O, d: { act: "l6", n: 50, text: "50 [V]" }, off: true },
  { id: "l8", r: 2, k: "act", who: A, d: { name: "Rally", ap: 0, free: true, tg: [{ ...K1, tier: null }] } },
  { id: "l9", r: 2, k: "dmg", who: K1, d: { act: "l8", n: 2, text: "2 [V]", ally: true } }
];
const rows = L.actionStats(log, creatures), sw = rows.find(r => r.name === "Swing"), ra = rows.find(r => r.name === "Rally");
check("one row a creature and Action; a struck-out line is not read", rows.length === 2 && sw.uses === 3 && sw.apSpent === 6, rows);
check("tiers and crits", sw.rolls === 3 && sw.t1 === 1 && sw.t2 === 1 && sw.t3 === 1 && sw.crit === 1, sw);
check("damage joined to its Action: dealt, raw, a use, an AP", sw.hits === 2 && sw.dealt === 12 && sw.raw === 14 && sw.perUse === 4 && sw.perAp === 2, sw);
check("Guard ignored: hits, all, how much", sw.igHits === 2 && sw.igAll === 1 && sw.igN === 3, sw);
check("named parts summed", sw.named.Vicious === 4, sw.named);
check("a free Action spends no AP; damage to an ally is not dealt", ra.apSpent === 0 && ra.dealt === 0 && ra.perAp === null, ra);
const md = L.exportAnalysis(log, creatures, { title: "T" });
check("the analysis has the Actions table before the turn log", md.indexOf("## Actions") > 0 && md.indexOf("## Actions") < md.indexOf("## Turn-by-Turn Log"));
check("the Swing row reads", /\| Kaela \| Swing \| \[.*Greatpick: .*\| 3 \| 6 \| 1\/1\/1\/1 \| 12 \(14\) \| 4 \| 2 \|/.test(md), md.split("\n").find(l => l.includes("| Swing |")));
const js = JSON.parse(L.exportJson(log, creatures, { title: "T" }));
check("the JSON carries the rows", Array.isArray(js.actions) && js.actions.some(r => r.name === "Swing" && r.dealt === 12));

console.log("--- 4. The wiring");
const act = src("module/actions.mjs"), cc = src("module/ccdamage.mjs");
check("the Action's log line gets its traits and weapon", /logAction\(.*traits: useTraits, weapon:/.test(act));
check("both damage cards carry the Action's log line", (act.match(/actLog: f\.logId/g) ?? []).length === 2);
check("the damage card logs act, ig and named", /act: s\.actLog/.test(cc) && /ig: hadGuard \? ig0 : 0/.test(cc) && /named\b/.test(cc));
check("the SIM's log reader reads the rows", /export function actionTotals/.test(fs.readFileSync(new URL("../../book/ruler/sim/logreader.mjs", ROOTURL), "utf8")));

console.log(fails ? `${fails} FAILED` : "all pass");
if (fails) process.exitCode = 1;
