// v0.0.703 (Release C): centralized socket.mjs router, Stone-Sense rule-granted Tremorsense,
// Swing and a Miss enemyStrikeMiss hook, and surgeSpend gating.
import assert from "node:assert/strict";
import { registerSocketHandler, dispatchSocketMessage, registeredSocketTypes } from "../../module/socket.mjs";
import { surgeSpend } from "../../module/roundrules.mjs";

const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {} };
globalThis.game = { system: { version: "0.0.703" }, version: "14", settings: { get: () => false }, user: { isGM: true, isActiveGM: true } };

const { actorOtherSenses } = await import("../../module/senses.mjs");
const { escalationAtRoll } = await import("../../module/actions.mjs");

// 1. Centralized socket router & gmOnly guard
let seen = 0;
registerSocketHandler("testPing", () => { seen++; }, { gmOnly: true });
assert.ok(registeredSocketTypes().includes("testPing"));
await dispatchSocketMessage({ type: "testPing" });
assert.equal(seen, 1);
globalThis.game.user.isActiveGM = false;
await dispatchSocketMessage({ type: "testPing" });
assert.equal(seen, 1, "gmOnly handler skipped for non-active-GM");

// 2. Stone-Sense canonical { kind: "sense", grant } rule -> Lesser Tremorsense (4 sq.)
const dwarf = {
  system: { senses: { list: [] } },
  effects: [],
  items: [{
    id: "st1", type: "feature", name: "Stone-Sense",
    system: { rules: [{ ruleType: "senses", givesSense: { name: "Lesser Tremorsense", range: 4, perceivesAs: "obscured", needs: "ground" } }] }
  }]
};
const senses = actorOtherSenses(dwarf);
assert.equal(senses.length, 1);
assert.equal(senses[0].name, "Lesser Tremorsense");
assert.equal(senses[0].range, 4);

// 3. Swing and a Miss canonical enemyStrikeMiss escalation hook (once per encounter)
const scoundrel = {
  uuid: "Actor.sc", name: "Scoundrel", system: {},   // v0.0.771: the roll's target is the bearer (target:is:self)
  effects: [],
  items: [{
    id: "sw1", type: "feature", name: "Swing and a Miss",
    system: { rules: [{ ruleType: "atMoment", moment: "actionRoll", when: ["action:trait:strike", "user:enemy", { equals: ["action:tier", 1] }, "target:is:self"], does: "raisesEscalation", oncePer: "encounter" }] }
  }],
  getFlag: (_ns, k) => (k === "once" ? {} : null)
};
const C1 = { id: "c1", started: true }, ROLL = { user: { uuid: "Actor.orc", name: "Orc" }, side: "enemy", use: { traits: ["strike", "melee"] }, tier: 1 };   // v0.0.771: the roll's facts
assert.equal(escalationAtRoll(scoundrel, C1, { ...ROLL, side: "ally" }).length, 0);   // an ally's miss: not the hook
assert.equal(escalationAtRoll(scoundrel, C1, { ...ROLL, tier: 2 }).length, 0);   // a Tier 2: not a miss
const hooks = escalationAtRoll(scoundrel, C1, ROLL);
assert.equal(hooks.length, 1);
scoundrel.getFlag = (_ns, k) => (k === "once" ? { [hooks[0].key]: { at: "c1:1:0" } } : null);
assert.equal(escalationAtRoll(scoundrel, C1, ROLL).length, 0);

// 4. Surge spending check
assert.equal(surgeSpend(2, 1), 1);
assert.equal(surgeSpend(0, 1), null);

console.log("socket router: ok | Stone-Sense:", senses[0].name, `${senses[0].range}sq | SwingAndAMiss once/enc: ok | surgeSpend(2,1):`, surgeSpend(2, 1));
