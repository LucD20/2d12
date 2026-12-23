// Run with: node tools/tests/run.mjs (or node tools/tests/t336.mjs)
// v0.0.543 (UI Overhaul Phase 2): Option A MTG-style LIFO Active Stack Panel (module/stackpanel.mjs) + in-place Reaction chain summary +
// Direction 3 Chat Cards & Stack CSS (styles/cards-chat.css, styles/stack.css).
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
const SP = await import(ROOTURL + "module/stackpanel.mjs");

console.log("--- 1. formatHeldDamage pool coloring");
console.log(SP.formatHeldDamage("14 [V] held -> Goblin Sneak"));
console.log(SP.formatHeldDamage("8 [R] dealt"));

console.log("--- 2. listRows (v0.0.638: the used ones in the order they resolve, then the ones deciding, then the passed)");
const sampleRows = [
  { i: 0, name: "Goblin Sneak", itemName: "Shriek", kind: "trigger", state: "wait", order: 0, ap: 1, answerer: "gm1", targetName: "Durgan", actorUuid: "Actor.g1" },
  { i: 1, name: "Aveline", itemName: "Shield of Faith", kind: "interrupt", state: "use", order: 1, ap: 1, answerer: "p1", targetName: "Durgan", actorUuid: "Actor.a1" },
  { i: 2, name: "Durgan", itemName: "Rebuke", kind: "trigger", state: "use", order: 2, ap: 1, answerer: "p2", targetName: "Orc", actorUuid: "Actor.d1" }
];
console.log("order:", SP.lifoSlabs(sampleRows).map(r => `${r.itemName}:${r.state}`).join(" | "));

console.log("--- 3. stackPanelHtml (GM vs Player, no hover tooltips)");
const st = {
  id: "m1",
  done: false,
  hold: true,
  ready: false,
  base: { kind: "damage", label: "Smite", face: { name: "Durgan" }, target: { name: "Goblin Sneak" }, held: 14 },
  rows: [sampleRows[0]]
};
const gmHtml = SP.stackPanelHtml([{ st, msgId: "msg1" }], { userId: "gm1", isGM: true });
const plHtml = SP.stackPanelHtml([{ st, msgId: "msg1" }], { userId: "p99", isGM: false });
console.log("GM has Trigger & Pass & Skip Others & Cancel:", gmHtml.includes('data-st-act="use"') && gmHtml.includes('data-st-act="pass"') && gmHtml.includes('data-st-act="skipAll"') && gmHtml.includes('data-st-act="cancel"'));
console.log("GM base slab colors [V]:", gmHtml.includes('<span class="st-vig">[V]</span>'));
console.log("Non-owner sees deciding and no buttons:", plHtml.includes("deciding") && !plHtml.includes('data-st-act="use"') && !plHtml.includes('data-st-act="skipAll"'));
console.log("Zero hover tooltips:", !/data-tooltip|title=/.test(gmHtml + plHtml));
console.log("Empty when all done:", SP.stackPanelHtml([{ st: { ...st, done: true }, msgId: "msg1" }], { isGM: true }) === "");

console.log("--- 4. reportHtml (v0.0.930: the report under the card)");
const doneSt = {
  id: "m1",
  done: true,
  rows: [
    { i: 0, name: "Goblin Sneak", itemName: "Shriek", kind: "trigger", state: "use", order: 1, result: "done", out: { tier: 2 } },
    { i: 1, name: "Orc", itemName: "Backhand", kind: "trigger", state: "pass", order: 0 }
  ]
};
const chain = (await import(new URL("../../module/rxreport.mjs", import.meta.url))).reportHtml(doneSt);
console.log("chain (v0.0.638: numbered) has 1 + Goblin Sneak + Shriek + Tier 2, excludes passed Orc:", chain.includes('rxr-num">1') && chain.includes("Goblin Sneak") && chain.includes("Shriek") && chain.includes("Tier 2") && !chain.includes("Backhand"));

console.log("--- 5. moment.mjs wiring & stylesheets");
const mom = src("module/moment.mjs");
console.log("moment wires Stack Panel & settle & sequential landedMoment:", mom.includes("syncStackPanel(st, msg.id)") && mom.includes("await settle(st, L.msg)") && mom.includes("twod12-rx-live-hidden") && mom.includes("registerStackPanel("));
console.log("styles/cards-chat.css & styles/stack.css registered:", src("system.json").includes("styles/cards-chat.css") && src("system.json").includes("styles/stack.css"));
