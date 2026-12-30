// Run with: node tools/tests/run.mjs t794
// v0.1.28 (the fifth live run, with Dice So Nice on): what waits for a card's 3D dice waits for every throw of that card, never for ever; its own wait answers at the first one that stops.
const ROOTURL = new URL("../../", import.meta.url).href, A = class {}, hooks = [];
globalThis.foundry = { applications: { api: { DialogV2: A, ApplicationV2: A }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
const messages = new Map(), log = [];
globalThis.game = { settings: { get: () => false }, user: { id: "u" }, messages };
// as its ThrowPipeline.js has it: a wait answers at once for a message that isn't thrown, and at the first throw of it that stops
const dice3d = { asked: 0, showForRoll: async () => true, waitFor3DAnimationByMessageID: async id => { dice3d.asked++; if (!messages.get(id)?._dice3danimating) return true; return new Promise(r => hooks.push([id, r])); } };
const land = id => { const m = messages.get(id); if (!--m._dice3danimating) delete m._dice3danimating; log.push("a throw lands"); for (const h of hooks.splice(0)) (h[0] === id ? h[1](true) : hooks.push(h)); };
const tick = () => new Promise(r => setTimeout(r, 5));
const R = await import(ROOTURL + "module/rollanim.mjs"), roll = await import(ROOTURL + "module/roll.mjs");
game.dice3d = dice3d;

console.log("--- two throws on one card: it waits for both");
messages.set("a", { id: "a", _dice3danimating: 2 }); const two = R.diceLanded("a").then(() => log.push("waited")); await tick(); land("a"); await tick(); land("a"); await two; console.log(log.join(", "));
console.log("--- nothing thrown: at once, asked once"); dice3d.asked = 0; messages.set("b", { id: "b" }); await R.diceLanded("b"); await R.whenRevealed("b"); console.log(dice3d.asked);
console.log("--- a throw that never stops: the limit"); messages.set("c", { id: "c", _dice3danimating: 1 }); const at = Date.now(); await R.diceLanded("c", 60); console.log(Date.now() - at < 1500);
console.log("--- a wait that answers at once while the dice are said to roll (Dice So Nice shows messages immediately): no endless loop"); dice3d.waitFor3DAnimationByMessageID = async () => { dice3d.asked++; return true; }; dice3d.asked = 0; await R.diceLanded("c", 60); console.log(dice3d.asked <= 12);
console.log("--- no Dice So Nice"); delete game.dice3d; await R.diceLanded("c"); await roll.showDice([{}]); console.log("ok");

console.log("--- a card's damage: after both throws, and beside what was written meanwhile; a card deleted meanwhile is left alone");
const CD = await import(ROOTURL + "module/ccdamage.mjs");
const card = id => { const m = { id, content: "", rolls: [], flags: { cc: { kind: "save", name: "Test", rows: [] } }, _dice3danimating: 1, getFlag: (s, k) => m.flags[k], writes: [],
  async update(d) { if (!messages.has(id)) throw new Error("does not exist"); if (d.rolls && !d.content) { m.rolls = d.rolls; m._dice3danimating = (m._dice3danimating ?? 0) + 1; } if (d["flags.twod12.ccDmg"]) { m.flags.ccDmg = d["flags.twod12.ccDmg"]; log.push("the damage is written"); } } }; messages.set(id, m); return m; };
Object.assign(game, { dice3d: { ...dice3d, isEnabled: () => true, waitFor3DAnimationByMessageID: async id => (messages.get(id)?._dice3danimating ? new Promise(r => hooks.push([id, r])) : true) } });
globalThis.canvas = { tokens: { placeables: [], controlled: [] } }; globalThis.fromUuidSync = () => null; globalThis.document = undefined;
const post = (into, name) => CD.postCcDamage({ title: "Test", groups: [{ tier: 1, comps: [{ pool: "B", sub: "Fi", total: 3, formula: "1d4", dice: [] }] }], targets: [{ uuid: name, name, tier: 1, g: 0 }], rolls: [{ toJSON: () => ({ r: name }) }], into });
log.length = 0; const m = card("d"), p = post(m, "Orc"); await tick(); await tick(); land("d"); await tick(); console.log("after the first throw:", log.join(", "));
m.flags.ccDmg = { rows: [{ uuid: "Wolf", name: "Wolf", tier: 2, g: 0 }], groups: [{ tier: 2, comps: [] }] };   // another player's creature, dealt while these dice rolled
land("d"); await p; console.log("after the second:", log.join(", "), "| on the card:", m.flags.ccDmg.rows.map(r => r.name).join(", "));
const gone = card("e"), q = post(gone, "Orc"); await tick(); await tick(); messages.delete("e"); for (const h of hooks.splice(0)) h[1](true); console.log("deleted:", await q);
