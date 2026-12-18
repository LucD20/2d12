// Run with: node tools/tests/run.mjs (or node tools/tests/t380.mjs)
// v0.0.613 (playtest 24; rules R1, R2, R3): areas and Hazardous Terrain. B8: a dead creature isn't an area's and Hazardous Terrain skips it;
// B9: an [HT] area affecting several creatures at one moment is one message (one roll); B10: undoing a movement isn't entering, and an [HT]
// area hits a creature once a turn-cycle however many of its squares it crosses (per AREA, not per square); I8: the [HT] of an area an Action
// places waits for the Action's card; M3: a Zone's "is placed" card only where it has "End it"; B12: an Effect placed on the map never lands
// on a creature. (B11, plain Difficult Terrain's look: t371.)
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), mergeObject: (a, b) => ({ ...a, ...b }), escapeHTML: s => String(s ?? "") } });
const apps = deep(); apps.api = deep(); apps.ux = { TextEditor: { implementation: { enrichHTML: async s => s } } }; foundry.applications = apps;
for (const n of ["Combat", "Combatant", "Actor", "Item", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "Scene", "TextEditor"]) globalThis[n] ??= class { static create() {} };
const hooks = {}; let hid = 0;
globalThis.Hooks = { on(n, fn) { (hooks[n] ??= new Map()).set(++hid, fn); return hid; }, off(n, id) { hooks[n]?.delete(id); }, once() {}, callAll() {} };
const fire = async (n, ...a) => { for (const fn of [...(hooks[n]?.values() ?? [])]) await fn(...a); };
globalThis.CONFIG = { Canvas: {}, statusEffects: [] };
globalThis.canvas = { ready: true, grid: { size: 100, getOffset: ({ x, y }) => ({ i: Math.floor(y / 100), j: Math.floor(x / 100) }) }, tokens: { placeables: [] } };
const chat = [];
globalThis.ChatMessage = { create: async d => { chat.push(String(d.content ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()); return {}; }, getSpeaker: () => ({}) };
globalThis.game = { items: [], packs: [], settings: { get() { return false; } }, user: { isGM: true, isActiveGM: true, id: "gm" }, i18n: { localize: s => s }, combat: null, scenes: [], keyboard: { isModifierActive: () => false } };
globalThis.fromUuid = async () => null; globalThis.fromUuidSync = () => null;

const AF = await import(new URL("../../module/areafx.mjs", import.meta.url).href);
const EF = await import(new URL("../../module/effects.mjs", import.meta.url).href);
const TP = await import(new URL("../../module/template.mjs", import.meta.url).href);

console.log("--- 1. R1: who is dead for an area (pure)");
const actor = (uuid, o = {}) => { const flags = {}; return { uuid, type: o.type ?? "npc", statuses: new Set(o.st ?? []), system: { atZero: !!o.zero }, getFlag: (s, k) => flags[k], setFlag: async (s, k, v) => { flags[k] = v; } }; };
const tok = (id, name, j, a, o = {}) => ({ id, name, uuid: `Scene.s.Token.${id}`, x: j * 100, y: 0, width: 1, height: 1, disposition: o.disp ?? -1, actor: a, combatant: o.defeated ? { isDefeated: true } : null, flags: {} });
const D = AF.deadForArea;
console.log("alive NPC:", D(tok("a", "A", 0, actor("A"))), "| Dead status:", D(tok("b", "B", 0, actor("B", { st: ["dead"] }))), "| combatant Defeated:", D(tok("c", "C", 0, actor("C"), { defeated: true })),
  "| NPC at 0, not Unconscious:", D(tok("d", "D", 0, actor("D", { zero: true }))), "| NPC at 0, Unconscious:", D(tok("e", "E", 0, actor("E", { zero: true, st: ["unconscious"] }))),
  "| a PC at 0 (Dying):", D(tok("f", "F", 0, actor("F", { type: "pc", zero: true }))));
console.log("an area's creatures use the same test (template.mjs outOfFight):", TP.outOfFight(tok("d", "D", 0, actor("D", { zero: true }))), TP.outOfFight({ actor: actor("X"), document: { combatant: null } }));
console.log("names:", JSON.stringify([AF.namesText(["A"]), AF.namesText(["A", "B"]), AF.namesText(["A", "B", "C"])]));
console.log("an undo isn't entering:", AF.undoMove({ method: "undo" }, {}), AF.undoMove({ method: "dragging" }, { twod12Move: "undo" }), "| a drag:", AF.undoMove({ method: "dragging" }, {}));
// creature 3rd in the order (own 2), hit at round 1 turn 0: v0.0.619 (Lucas, "A"): blocked until the same turn of the next round (round 2 turn 0),
// its own turn in between included (it was until its next turn started, round 1 turn 2)
const now = (round, turn) => ({ round, turn, own: 2 });
console.log("once a turn-cycle (flag or claim):", AF.htClaimOk([undefined, undefined], now(1, 0)), AF.htClaimOk([[1, 0], undefined], now(1, 1)), AF.htClaimOk([undefined, [1, 0]], now(1, 1)), AF.htClaimOk([[1, 0], [1, 0]], now(1, 2)), "| the same turn of the next round:", AF.htClaimOk([[1, 0], [1, 0]], now(2, 0)), "| a creature standing in it, hit at its own turn's end each round:", AF.htClaimOk([[1, 2], undefined], now(2, 2)));
console.log("B12: an Effect placed on the map isn't a creature's:", EF.isMapEffect({ type: "effect", system: { where: "onMap" } }), EF.isMapEffect({ type: "effect", system: { where: "onCreature" } }));

console.log("--- 2. B9 / I8 / M3: Burning Ground appears on three creatures (one dead) and waits for the Action's card");
const regions = Object.assign([], { get(id) { return this.find(r => r.id === id); } });
const scene = { regions, tokens: [] };
globalThis.canvas.scene = scene;
const kaela = actor("Scene.s.Token.k.Actor.kaela", { type: "pc" });
const T = { gob: tok("g", "Goblin Sneak", 0, actor("Gob")), wisp: tok("w", "Grave Wisp", 1, actor("Wisp")), dead: tok("x", "Dead Goblin", 2, actor("Dead", { zero: true })), out: tok("o", "Orc Warrior", 5, actor("Orc")) };
for (const t of Object.values(T)) { t.parent = scene; scene.tokens.push(t); }
const zone = { name: "Burning Ground", cells: ["0,0", "0,1", "0,2", "0,3"], originUuid: kaela.uuid, originDisposition: 1, waitCard: true,
  inside: [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["entering", "turn"], damage: [], note: "It burns." }], ends: { duration: { until: "rounds", rounds: 2 } } };
const mkRegion = (id, z) => ({ id, uuid: `Scene.s.Region.${id}`, parent: scene, getFlag: (s, k) => (k === "zone" ? z : undefined) });
const r1 = mkRegion("r1", zone); regions.push(r1);
game.combat = { started: true, round: 1, turn: 0, turns: [{ tokenId: "k" }, { tokenId: "g" }, { tokenId: "w" }, { tokenId: "o" }] };
AF.registerAreaHooks();
const placing = fire("createRegion", r1, {});
await new Promise(r => setTimeout(r, 20));
console.log("before the Action's card:", chat.length, "message(s) (no \"is placed\" card: no End it)");
chat.push("[the Action's card: Burning Ground]");
await fire("createChatMessage", { getFlag: (s, k) => (k === "action" ? { actorUuid: kaela.uuid } : undefined) });
await placing;
console.log("then:", JSON.stringify(chat));

console.log("--- 3. B10 / R3: undo, crossing, re-entering");
chat.length = 0;
const mv = async (t, fromJ, toJ, o = {}) => { t.x = toJ * 100; await fire("moveToken", t, { origin: { x: fromJ * 100, y: 0 }, destination: { x: toJ * 100, y: 0 }, method: o.undo ? "undo" : "dragging" }, {}); };
await mv(T.out, 5, 3, { undo: true });
console.log("the Orc moved back into it by an undo (Move back):", chat.length, "message(s)");
await mv(T.out, 3, 5);
await mv(T.out, 5, 3);
console.log("the Orc enters it:", JSON.stringify(chat));
await mv(T.out, 3, 0); await mv(T.out, 0, 6); await mv(T.out, 6, 1);
console.log("crosses its squares, leaves and comes back in the same turn-cycle:", chat.length, "message(s) in all");
game.combat.round = 2; game.combat.turn = 3;
await mv(T.out, 1, 7); await mv(T.out, 7, 2);
console.log("its next turn-cycle (round 2, its turn): enters again:", chat.length, "message(s) in all");
game.combat.combatants = new Map([["cx", { token: T.dead }], ["cw", { token: T.wisp }]]);
chat.length = 0;
await fire("combatTurnChange", game.combat, { combatantId: "cx" });
console.log("B8: the dead goblin ends its turn in it:", chat.length, "message(s)");
game.combat.round = 3;
await fire("combatTurnChange", game.combat, { combatantId: "cw" });
console.log("the Grave Wisp ends its turn in it (round 3):", JSON.stringify(chat));

console.log("--- 4. M3: a Zone that can be ended with an Action keeps its card");
chat.length = 0;
await AF.postZoneCard(mkRegion("r2", { ...zone, name: "Smoke", ends: { someoneEndsIt: { who: "origin", ap: 1 } } }));
await AF.postZoneCard(mkRegion("r3", { ...zone, name: "Burning Ground" }));
console.log(chat.length, "card:", /Smoke is placed/.test(chat[0] ?? ""), /End it \(1 AP\)/.test(chat[0] ?? ""));

console.log("--- 5. B12: Crack the Ground's floor (an Effect on the map) given to a creature by an Action's Apply");
let touched = 0;
globalThis.fromUuid = async u => (u === "Item.crack" ? { type: "effect", name: "Crack the Ground", system: { where: "onMap" } } : { documentName: "Actor", name: "Durgan", get isOwner() { touched++; return true; }, effects: [] });
await EF.applyEffects(["Item.crack"], ["Actor.durgan"], { actorUuid: "Actor.ogre" });
console.log("Durgan looked up to receive it:", touched, "time(s)");
globalThis.fromUuid = async () => null;
