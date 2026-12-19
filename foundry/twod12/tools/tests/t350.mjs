// Run with: node tools/tests/run.mjs (or node tools/tests/t350.mjs)
// v0.0.600 (foundry-backlog.md, THE ENCOUNTER SCORE; book, Chapter 14, "The Encounter Score"): the score as a pure function (roundrules.mjs
// encounterScore, scoreBand), the book's table for four PCs, the Minion rule (past one a PC, each further Minion counts 0.15), the bands' edges;
// then the GM's line in the combat tracker (combat.mjs encounterScoreOf and the renderCombatTracker hook) and the NPC Builder's CV tooltip.
const ROOTURL = new URL("../../", import.meta.url).href;
const handlers = {};
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on: (n, f) => { (handlers[n] ??= []).push(f); }, once() {}, off() {} };
globalThis.ui = { notifications: { info() {}, warn() {} }, combat: { render() { renders++; } } };
let renders = 0;
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => String(s) } };
globalThis.game = { settings: { get: () => 0 }, time: { worldTime: 0 }, user: { id: "u", isGM: true, isActiveGM: true }, combat: null, items: [], packs: new Map(), actors: [], socket: { on() {}, emit() {} } };
globalThis.fromUuidSync = () => null;
const R = await import(ROOTURL + "module/roundrules.mjs");
const S = 100, E = 200, G = 50, M = 30;
const of = (n, cv) => Array(n).fill(cv);
const show = (label, cvs, pcs = 4) => { const r = R.encounterScore(cvs, pcs); console.log(`${label}: ${r.score} ${r.band} (T ${+r.T.toFixed(2)}, Q ${+r.Q.toFixed(4)}, raw ${+r.raw.toFixed(2)})`); return r; };

console.log("The book's table, four PCs (Chapter 14):");
const book = [["2 Standards", of(2, S), 19, "Easy"], ["2 Standards and a Grunt", [S, S, G], 27, "Normal"], ["A Standard, 2 Grunts and 3 Minions", [S, G, G, M, M, M], 32, "Normal"],
  ["2 Standards and 2 Grunts", [S, S, G, G], 36, "Normal"], ["3 Standards", of(3, S), 38, "Normal"], ["An Elite and 2 Grunts", [E, G, G], 42, "Normal"],
  ["An Elite and a Standard", [E, S], 44, "Normal"], ["3 Standards and a Grunt", [S, S, S, G], 48, "Hard"], ["3 Standards and 2 Grunts", [S, S, S, G, G], 61, "Deadly"],
  ["4 Standards", of(4, S), 63, "Deadly"], ["An Elite, 2 Grunts and 3 Minions", [E, G, G, M, M, M], 62, "Deadly"], ["2 Elites", of(2, E), 75, "Deadly"]];
let all = true;
for (const [label, cvs, score, band] of book) { const r = show(`  ${label}`, cvs); if (r.score !== score || r.band !== band) { all = false; console.log("    MISMATCH: the book says", score, band); } }
console.log("every row as the book's table:", all);
console.log("4 Standards against 5 PCs (the book: Normal, 40):", R.encounterScore(of(4, S), 5).score, R.encounterScore(of(4, S), 5).band);
const ex = R.encounterScore([S, S, S, G, G], 4), ex2 = R.encounterScore([S, S, S], 4);
console.log("the book's example (3 Orc Warriors and 2 Grave Wisps: T 4, Q 3.5, 61 Deadly; without the wisps: 38):", ex.T, ex.Q, ex.score, ex.band, "|", ex2.score, ex2.band);

console.log("\nMinions (past one a PC, each further Minion 0.15):");
show("  4 Minions (each 0.3)", of(4, M));
show("  5 Minions (the fifth 0.15)", of(5, M));
const m8 = show("  8 Minions alone", of(8, M)), m12 = show("  12 Minions alone", of(12, M));
console.log("  8 Minions: T = 4 x 0.3 + 4 x 0.15 = 1.8, Q = 0.45:", +m8.T.toFixed(2) === 1.8 && +m8.Q.toFixed(4) === 0.45, "| 12 Minions: T 2.4:", +m12.T.toFixed(2) === 2.4);
// The book's prose says "about 10" and "about 16": those are the dice model's (book/bestiary-design.md, the budget's decision 3), not the formula's (11.5 and 19.7)
show("  3 Standards and 6 Minions", [...of(3, S), ...of(6, M)]);
show("  2 Minions against 1 PC (the second 0.15)", of(2, M), 1);
console.log("  a Minion flagged by its rank, at another CV (35: the first 0.35, the next 0.175):", +R.encounterScore([{ cv: 35, minion: true }, { cv: 35, minion: true }], 1).T.toFixed(3));
console.log("  a 30 that isn't a Minion counts whole:", +R.encounterScore([{ cv: 30, minion: false }, { cv: 30, minion: false }], 1).T.toFixed(3));
console.log("  the Minions counted whole are the ones of the highest CV:", +R.encounterScore([{ cv: 20, minion: true }, { cv: 40, minion: true }], 1).T.toFixed(3));

console.log("\nThe bands at their edges:", [0, 25, 25.01, 26, 37, 45, 46, 55, 56, 75, 120].map(s => `${s} ${R.scoreBand(s).label}`).join(" · "));
console.log("classes:", ["Easy", "Normal", "Hard", "Deadly"].map((l, i) => `${l} ${R.scoreBand([10, 30, 50, 60][i]).cls}`).join(" · "));
console.log("plain rounding: 62.5 ->", R.encounterScore(of(4, S), 4).score, "| 37.5 ->", R.encounterScore(of(3, S), 4).score, "| 18.75 ->", R.encounterScore(of(2, S), 4).score);
console.log("no PCs or no enemies: no score:", R.encounterScore(of(3, S), 0), R.encounterScore([], 4), R.encounterScore([0, null], 4));
const EL = await import(ROOTURL + "module/enclog.mjs");
console.log("the Encounter Log's band reads the same edges:", [25, 45, 55, 56].map(p => EL.fightDifficulty(p, 1).text).join(" | "));

console.log("\nThe combat tracker (combat.mjs):");
const C = await import(ROOTURL + "module/combat.mjs");
C.registerCombatHooks();
const actor = (id, type, sys = {}, owned = false) => ({ id, type, system: sys, hasPlayerOwner: owned, prototypeToken: { disposition: type === "character" ? 1 : -1 } });
const cmb = (id, a, disp, defeated = false) => ({ id, actorId: a.id, tokenId: `t${id}`, actor: a, token: { disposition: disp }, isDefeated: defeated, getFlag: () => undefined });
const pcs = ["Aveline", "Durgan", "Krysta", "Brann"].map((n, i) => cmb(`p${i}`, actor(`pc${i}`, "character", {}, true), 1));
const orcs = [0, 1, 2].map(i => cmb(`o${i}`, actor("orc", "npc", { role: "standard", cv: 100 }), -1, i === 0));
const wisps = [0, 1].map(i => cmb(`w${i}`, actor("wisp", "npc", { role: "grunt", cv: 50 }), -1));
const combatOf = list => ({ started: false, combatants: Object.assign(list, { get: id => list.find(c => c.id === id) }), combatant: null });
let combat = combatOf([...pcs, ...orcs, ...wisps]);
console.log("4 PCs, 3 Orc Warriors (one defeated) and 2 Grave Wisps:", JSON.stringify(C.encounterScoreOf(combat), (k, v) => (typeof v === "number" ? +v.toFixed(3) : v)));
console.log("the wisps removed:", C.encounterScoreOf(combatOf([...pcs, ...orcs])).score, C.encounterScoreOf(combatOf([...pcs, ...orcs])).band);
const ally = cmb("f", actor("guard", "npc", { role: "standard", cv: 100 }), 1), neutral = cmb("n", actor("bear", "npc", { role: "grunt", cv: 50 }), 0);
console.log("a Friendly NPC isn't an enemy; a Neutral one is:", C.encounterScoreOf(combatOf([...pcs, ...orcs, ally])).score, C.encounterScoreOf(combatOf([...pcs, ...orcs, neutral])).score);
const noCv = cmb("x", actor("old", "npc", { role: "elite" }), -1), goblins = [0, 1, 2, 3, 4].map(i => cmb(`g${i}`, actor("gob", "npc", { role: "minion", cv: 30 }), -1));
console.log("no stored CV: its rank's (an Elite, 200):", C.encounterScoreOf(combatOf([...pcs, noCv])).T, "| five Minions of a squad, each its own combatant (T 1.35):", +C.encounterScoreOf(combatOf([...pcs, ...goblins])).T.toFixed(2));
const unowned = cmb("u", actor("pcX", "character", {}, false), 1), hostilePc = cmb("h", actor("pcY", "character", {}, false), -1);
console.log("a character on the Friendly side counts as a PC with no player; a hostile one with no player doesn't:", C.encounterScoreOf(combatOf([unowned, ...orcs])).n, C.encounterScoreOf(combatOf([unowned, hostilePc, ...orcs])).n);
console.log("no PCs: none:", C.encounterScoreOf(combatOf([...orcs])), "| no enemies: none:", C.encounterScoreOf(combatOf([...pcs])));

// the hook's line, on a stand-in for the tracker's element
const mkEl = tag => { const e = { tag, className: "", innerHTML: "", children: [], dataset: {}, style: { setProperty() {} }, classList: { add() {}, toggle() {} }, setAttribute() {}, addEventListener() {},
  append(...k) { this.children.push(...k); }, remove() { header.children = header.children.filter(x => x !== this); },
  querySelector(sel) { if (sel === "header") return this === root ? header : null; const cls = sel.replace(/^\./, ""); return (this === root ? header.children : this.children).find(x => x.className.split(" ").includes(cls)) ?? null; },
  querySelectorAll() { return []; } }; return Object.setPrototypeOf(e, HTMLElement.prototype); };
globalThis.HTMLElement = class {};
globalThis.document = { createElement: mkEl };
const root = mkEl("section"), header = mkEl("header");
const render = () => { for (const f of handlers.renderCombatTracker) f({}, root); return header.children.find(x => x.className === "twod12-escore"); };
game.combat = combat;
console.log("the GM's line:", render()?.innerHTML);
console.log("drawn once after a second render:", (render(), header.children.filter(x => x.className === "twod12-escore").length));
game.combat = combatOf([...pcs, ...orcs]);
console.log("after the wisps leave:", render()?.innerHTML);
game.combat = combatOf([...orcs]);
console.log("no PCs: no line:", render() === undefined);
game.combat = combat; game.user.isGM = false;
console.log("a player sees no line:", render() === undefined);
game.user.isGM = true;
renders = 0;
for (const f of handlers.updateToken) f({ id: "to1" }, { disposition: 1 });
for (const f of handlers.updateToken) f({ id: "to1" }, { x: 5 });
for (const f of handlers.updateToken) f({ id: "elsewhere" }, { disposition: 1 });
for (const f of handlers.updateActor) f({ id: "orc" }, { system: { role: "elite" } });
for (const f of handlers.updateActor) f({ id: "orc" }, { system: { vigor: 3 } });
await new Promise(r => setTimeout(r, 150));   // v0.0.880: the redraws are gathered into one (combat.mjs trackerRender)
console.log("drawn again on a combatant token's side change and an NPC's rank change, not on other changes, gathered into one redraw:", renders);

console.log("\nThe NPC Builder's CV tooltip (npcbuilder.mjs cvTip):");
const NB = await import(ROOTURL + "module/npcbuilder.mjs"), CF = await import(ROOTURL + "module/config.mjs");
console.log(NB.cvTip(CF.TWOD12.npcRoles.standard));
