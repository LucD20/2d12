// Run with: node tools/tests/run.mjs (or node tools/tests/t535.mjs)
// v0.0.783 ([Chain], Lucas 2026-12-15; archive/foundry-plans/chain-plan.md section 6): the pure half. The order and the walk (orderstack.mjs, moved out of
// startstack.mjs: the start stack's own tests t234 / t235 / t390-392 still pass through its re-export), the stop as `when` terms (fxrules.mjs
// chainIssues, chainSentence; rulequery.mjs chainStopHolds over chainLinkFacts), Tumble's data, and no card name in the code.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const O = await import(ROOTURL + "module/orderstack.mjs");
const S = await import(ROOTURL + "module/startstack.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- the order (orderstack.mjs)");
let st = { rows: [0, 1, 2].map(i => ({ i, state: "wait" })), order: [0, 1, 2], cur: -1 };
st = O.moveRow(st, 2, -1);
console.log("the third up one:", st.order.join(","), "| the top can't go up:", O.moveRow(st, 0, -1).order.join(","), "| a drag:", O.setOrder(st, [2, 1, 0]).order.join(","), "| a wrong drag:", O.setOrder(st, [2, 2, 0]).order.join(","));
check("moveRow and setOrder", st.order.join(",") === "0,2,1" && O.setOrder(st, [2, 1, 0]).order.join(",") === "2,1,0" && O.setOrder(st, [2, 2, 0]).order.join(",") === "0,2,1");
st = O.beginOrder(st);
check("Begin: the first row is now; the order is locked", st.cur === 0 && st.rows[0].state === "now" && O.moveRow(st, 2, -1) === st && O.setOrder(st, [1, 2, 0]) === st && O.beginOrder(st) === st);
st = O.nextRow(st); st = O.nextRow(st, true); st = O.advance(st, "stop", { tier: 1 });
console.log("states:", st.rows.map(r => `${r.i}:${r.state}`).join(" "), "| cur", st.cur);
check("next, skip, over", st.rows.map(r => r.state).join(",") === "done,stop,skip" && O.isOver(st) && st.rows[1].tier === 1);
check("the start stack walks with the same functions (its re-export)", S.moveRow === O.moveRow && S.setOrder === O.setOrder && S.nextRow === O.nextRow && S.startResolve === O.beginOrder && S.resolved === O.isOver);

console.log("--- the stop (fxrules.mjs chainIssues, chainSentence)");
const tumble = BASIC_ACTIONS.tumble;
console.log("Tumble:", JSON.stringify(tumble.traits), JSON.stringify(tumble.chainStops), "|", FR.chainSentence(tumble.chainStops));
check("Tumble is [Chain], stops on a Tier 1", tumble.traits.includes("chain") && JSON.stringify(tumble.chainStops) === '[{"atMost":["action:tier",1]}]' && FR.chainSentence(tumble.chainStops) === "The chain stops on a Tier 1.");
check("Tumble's item has no issue", FR.itemIssues({ ...tumble, versions: tumble.versions }).length === 0, FR.itemIssues(tumble));
const iss = (sys, ctx) => FR.chainIssues(sys, ctx);
const cases = {
  "the trait without the field": iss({ traits: ["chain", "appeal"], versions: [{ noTiers: true }] }),
  "never ([])": iss({ traits: ["chain", "appeal"], chainStops: [], versions: [{ noTiers: true }] }),
  "the field without the trait": iss({ traits: ["appeal"], chainStops: [{ atMost: ["action:tier", 1] }] }),
  "an invalid term": iss({ traits: ["chain"], chainStops: ["nonsense:what"], versions: [{ noTiers: true }] }),
  "a term naming its cause": iss({ traits: ["chain"], chainStops: [{ atLeast: ["cause:tier", 2] }], versions: [{ noTiers: true }] }),
  "a card roll": iss({ traits: ["chain", "arms", "strike"], chainStops: [{ atMost: ["action:tier", 1] }], versions: [{ noTiers: false }] }),
  "a Save chain's card": iss({ traits: new Set(["chain", "power", "save"]), chainStops: [], versions: [{ noTiers: false }] })
};
for (const [k, v] of Object.entries(cases)) console.log(`${k}:`, JSON.stringify(v));
check("chainIssues", cases["the trait without the field"].length === 1 && !cases["never ([])"].length && cases["the field without the trait"][0] === "chainStops without the Chain trait"
  && cases["an invalid term"].length === 1 && cases["a term naming its cause"].length === 1 && /card roll/.test(cases["a card roll"][0] ?? "") && !cases["a Save chain's card"].length);
check("itemIssues reports them", FR.itemIssues({ traits: ["appeal"], chainStops: [{ atMost: ["action:tier", 1] }] }).some(x => x.startsWith("chain: ")));
console.log("never:", FR.chainSentence([]));

console.log("--- the stop read after a link (rulequery.mjs)");
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const who = name => ({ id: name, name, uuid: `Actor.${name}`, type: "npc", effects: [], items: [], itemTypes: {}, statuses: new Set(), system: { escalation: 0, speed: 5, attributes: { body: 1 } }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [] });
const link = (tier, stops = tumble.chainStops) => RQ.chainStopHolds(stops, RQ.chainLinkFacts({ user: who("Tobin"), target: who("Orc Warrior"), tier, action: { traits: tumble.traits, name: "Tumble" } }));
console.log("Tier 1:", link(1), "| Tier 2:", link(2), "| Tier 3:", link(3), "| empty:", link(1, []), "| a Tier 3 stop on a Tier 3:", link(3, [{ atLeast: ["action:tier", 3] }]));
check("a Tier 1 stops Tumble, a Tier 2 or 3 doesn't; empty never stops; another card's terms need no code", link(1) && !link(2) && !link(3) && !link(1, []) && link(3, [{ atLeast: ["action:tier", 3] }]));
const warn = console.warn; let warned = 0; console.warn = () => { warned++; };
const unknown = RQ.chainStopHolds(["roll:nonsense"], RQ.chainLinkFacts({ user: who("Tobin"), target: who("Orc Warrior"), tier: 1, action: {} }));
console.warn = warn;
console.log("a term it can't read:", unknown, "| warned:", warned);
check("a term it can't read doesn't stop it (one warning)", unknown === false && warned <= 1);

console.log("--- the trait's lists, the data field, no card name");
check("Chain in Kind (config.mjs), its label and words", TWOD12.traitGroups.find(g => g.key === "kind").traits.includes("chain") && TWOD12.traits.chain === "Chain" && !!TWOD12.traitHelp.chain);
const src = f => fs.readFileSync(new URL(`module/${f}`, ROOTURL), "utf8");
check("ActionData stores chainStops", /chainStops: new ArrayField\(new AnyField\(\)\)/.test(src("data.mjs")));
check("no module names Tumble for its chain (t164)", !/tumble/i.test(src("chainrun.mjs")) && !/tumble/i.test(src("orderstack.mjs")) && !/Tumble/.test(src("chatcards.mjs").split("v0.0.783: a [Chain] Action's links")[1] ?? ""));
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
