// Run with: node tools/tests/run.mjs (or node tools/tests/t573.mjs)
// v0.0.850 (the armor pass's last step, archive/foundry-plans/armor-materials-plan.md section 3): Drop Prone's Version gives Prone by itself (fx.all, the
// Conditions compendium's Prone); Grab's Tiers make the target Grabbed by you for 1 round (1 AP: Tier 3; 2 AP: Tiers 2 and 3); both Gold.
// An NPC's worn armor brings no passive (book, Chapter 14, An NPC's armor: the material only); a PC's still does.
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const { BASIC_ACTIONS: B } = await import(ROOTURL + "module/basic-data.mjs");
const PS = await import(ROOTURL + "module/passives.mjs");
const { uuidOf } = await import("../ids.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- Drop Prone");
const dp = B.dropProne, v = dp.versions[0];
check("1 AP, no Tiers", v.ap === 1 && v.noTiers === true);
check("its fx.all gives the Conditions compendium's Prone, applied on use", v.fx.all.length === 1 && v.fx.all[0].uuid === uuidOf("conditions", "Prone") && v.fx.all[0].mode === "auto", v.fx);
check("its text says it without a second button", v.effects === "You fall Prone.", v.effects);
check("Gold", dp.automation === "gold");

console.log("--- Grab");
const gr = B.grab, chip = "@Condition[grabbed|rounds:1]{Grabbed by you (1 round)}";
const has = (ver, n) => String(ver[`x${n}`] ?? "").includes(chip);
check("1 AP: Grabbed on Tier 3 only", !has(gr.versions[0], 1) && !has(gr.versions[0], 2) && has(gr.versions[0], 3), gr.versions[0]);
check("2 AP: Grabbed on Tiers 2 and 3", !has(gr.versions[1], 1) && has(gr.versions[1], 2) && has(gr.versions[1], 3), gr.versions[1]);
check("its Requirement and Body or Appeal stay", /SR is at most 1 higher/.test(gr.requirements) && gr.vs === "roll" && gr.traits.includes("body") && gr.traits.includes("appeal"));
check("Gold", gr.automation === "gold");

console.log("--- An NPC's worn armor: the material only");
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const passive = { ruleType: "stats", stat: "speed", amount: 1 };
const armor = { id: "a1", uuid: "Item.a1", type: "armor", name: "Buff Coat", system: { worn: true, category: "light", rules: [passive] }, flags: {}, getFlag };
const mk = type => ({ type, items: [armor], effects: [] });
const pc = PS.passiveSources(mk("character")).filter(e => e.itemType === "armor" && !e.drawback && !e.builtIn);
const npc = PS.passiveSources(mk("npc")).filter(e => e.itemType === "armor");
check("a PC wearing it gets its passive", pc.length === 1, pc.map(e => e.name));
check("an NPC wearing it gets nothing from it (no passive, no drawbacks)", npc.length === 0, npc.map(e => e.name));

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exit(1);
