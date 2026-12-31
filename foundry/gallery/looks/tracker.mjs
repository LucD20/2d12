// The Combat tab (v0.0.963): the live module/tracker.mjs, trackerview.mjs and carousel.mjs on a stand-in for Foundry's documents and its tracker
// application, docked (300 px) and popped out (420 px). The creatures are made up; window.TRK holds the stand-ins and a log of what the clicks did.
//   tracker.html?look=modern|classic&theme=dark|light&s=gm|player|prep|none
const q = new URLSearchParams(location.search), S = q.get("s") ?? "gm", GM = S !== "player";
document.body.classList.add(`theme-${q.get("theme") === "light" ? "light" : "dark"}`);
document.documentElement.classList.toggle("look-classic", q.get("look") === "classic");
const A = "../../twod12/art/", IC = "../../twod12/icons/conditions/", log = [], hooks = {};
const note = (...a) => log.push(a.join(" "));
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [], ui: {} };
globalThis.Hooks = { on: (n, f) => { (hooks[n] ??= []).push(f); }, once() {}, off() {}, callAll() {} };
const fire = (n, ...a) => (hooks[n] ?? []).forEach(f => f(...a));
globalThis.ui = { notifications: { info() {}, warn: t => note("warn", t) } };
globalThis.canvas = { scene: { id: "s" }, animatePan: () => note("pan") };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: x => x }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), escapeHTML: s => s } };
const set = { momentum: 2, carousel: false };
globalThis.ChatMessage = { create: async () => null };
globalThis.game = { settings: { get: (n, k) => { if (k.startsWith("group_")) throw 0; return set[k] ?? null; }, set: async (n, k, v) => { set[k] = v; note("set", k, v); fire("updateSetting", { key: `${n}.${k}` }); }, register() {} }, time: { worldTime: 0 }, items: [], packs: new Map(), actors: [], messages: { contents: [] },
  user: { id: "u", isGM: GM, isActiveGM: GM, targets: new Set([{ id: "tg" }]) }, socket: { on() {}, emit() {} }, i18n: { localize: s => s } };
globalThis.fromUuidSync = () => null;

const HB = await import("../../twod12/module/healthboxes.mjs");
// a sample's Health from its Vigor and Resolve [left, whole]: a third of each in Grit, as data.mjs has it
const sheetHealth = ([v, vm], [r, rm]) => { const b = HB.gritSplit(vm, rm), l = HB.boxesLeft({ v: b.vigor, r: b.resolve, g: b.grit }, vm - v, rm - r); return { bdt: b.vigor, mdt: b.resolve, grit: b.grit, pool: vm + rm, vigorLeft: l.v, resolveLeft: l.r, gritLeft: l.g }; };
const fx = (...names) => names.map(n => ({ id: n, name: n[0].toUpperCase() + n.slice(1), img: `${IC}${n}.svg`, isTemporary: true, flags: {} }));
const mk = (id, name, img, init, side, v, r, ap, o = {}) => {
  const flags = { ap, init: o.squad ? { squad: "g1" } : {}, ...(o.frozen ? { frozen: true } : {}) };
  const token = { id: `t${id}`, disposition: side, name, texture: { src: `${A}${img}` }, object: { isOwner: GM || side === 1, isTargeted: false, center: { x: 0, y: 0 }, visible: true, control: () => note("select", id), setTarget: () => note("target", id), _onHoverIn() { this._hover = true; }, _onHoverOut() { this._hover = false; } } };
  const actor = { id: `a${id}`, uuid: `a${id}`, name, type: side === 1 ? "character" : "npc", hasPlayerOwner: side === 1, effects: [], appliedEffects: [], temporaryEffects: fx(...(o.fx ?? [])), statuses: new Set(), items: [], flags: {}, getFlag: () => undefined, sheet: { render: () => note("sheet", id) },
    system: { role: o.max === 3 ? "minion" : "standard", cv: o.max === 3 ? 30 : 100, apPerTurn: o.max ?? 0, speed: 5, isMinion: o.max === 3, ...(o.max === 3 ? { bdt: v[1], mdt: r[1], pool: v[1] + r[1], vigorLeft: v[0], resolveLeft: r[0], grit: 0, gritLeft: 0 } : sheetHealth(v, r)), damage: {}, atZero: !!o.dead } };
  const c = { id, name, img: `${A}${img}`, initiative: init, tokenId: `t${id}`, actorId: `a${id}`, token, actor, hidden: !!o.hidden, isDefeated: !!o.dead, defeated: !!o.dead, isOwner: GM || o.mine, flags: { twod12: flags },
    getFlag: (n, k) => flags[k], setFlag: async (n, k, x) => { flags[k] = x; note("flag", id, k, x); fire("updateCombatant", c, {}); }, unsetFlag: async (n, k) => { delete flags[k]; }, update: async d => { note("update", id, JSON.stringify(d)); for (const [k, x] of Object.entries(d)) if (k.startsWith("flags.twod12.")) flags[k.slice(13)] = x; else c[k] = x; fire("updateCombatant", c, {}); } };
  token.actor = actor; token.combatant = c; return c;
};
const P = S === "prep", list = [
  mk("k", "Kaela", "pcs/kaela.webp", 20, 1, [14, 20], [8, 16], 1),
  mk("a", "Aveline", "pcs/aveline.png", 19, 1, [17, 26], [12, 18], 2, { fx: ["empowered"], mine: true }),
  mk("o", "Orc Warrior", "npcs/orc-warrior.png", P ? null : 17, -1, [22, 30], [14, 14], 4, { fx: ["bloodied", "pressed"] }),
  mk("d", "Durgan", "pcs/durgan.png", 15, 1, [9, 30], [14, 14], 2, { fx: ["pressed"] }),
  mk("g", "Ogre Chieftain of the Broken Tusk", "npcs/ogre-chieftain.png", P ? null : 14, -1, [41, 52], [20, 28], 4, { fx: ["riled", "slowed", "staggered", "winded"] }),
  mk("s", "Sylwen", "pcs/sylwen.webp", 11, 1, [18, 18], [16, 20], 4, { frozen: !P }),
  mk("g1", "Goblin Sneak 1", "npcs/goblin-sneak.png", P ? null : 9, -1, [6, 6], [4, 4], 3, { max: 3, squad: true }),
  mk("g2", "Goblin Sneak 2", "npcs/goblin-sneak.png", P ? null : 9, -1, [6, 6], [4, 4], 3, { max: 3, squad: true, hidden: true }),
  mk("g3", "Goblin Sneak 3", "npcs/goblin-sneak.png", P ? null : 9, -1, [0, 6], [0, 4], 0, { max: 3, squad: true, dead: !P })
];
const does = k => async (...a) => { note(k, ...a.map(x => (typeof x === "object" ? JSON.stringify(x) : x))); fire("updateCombat", combat, {}); };
const combat = { id: "c1", started: !P, round: 2, turn: 1, turns: list, combatants: Object.assign([...list], { get: id => list.find(c => c.id === id) }), get combatant() { return this.started ? list[this.turn] : null; }, getFlag: () => undefined, flags: {},
  ...Object.fromEntries(["previousTurn", "previousRound", "nextRound", "endCombat", "startCombat", "rollInitiative", "setInitiative", "rollAll", "rollNPC", "resetAll", "activate"].map(k => [k, does(k)])),
  nextTurn: async () => { combat.turn++; note("nextTurn"); fire("updateCombat", combat, {}); } };
game.combat = S === "none" ? null : combat;
game.combats = { combats: S === "none" ? [] : [combat, { id: "c2", activate: () => note("activate c2") }] };
const T = await import("../../twod12/module/tracker.mjs"), C = await import("../../twod12/module/carousel.mjs");
for (const h of ["updateCombat", "updateCombatant"]) (hooks[h] ??= []).push(() => C.renderCarousel());
T.registerTracker();
const board = document.createElement("main"); board.id = "board"; document.body.append(board);
const app = (el, pop) => ({ element: el, isPopout: pop, setPosition: p => note("size", JSON.stringify(p)), _createContextMenu: (h, sel) => note("menu", sel), _onToggleHidden: c => c.update({ hidden: !c.hidden }), _onToggleDefeatedStatus: c => note("defeated", c.id), _onPingCombatant: c => note("ping", c.id), _onRollInitiative: c => note("roll", c.id), _getEntryContextOptions: () => [] });
const side = document.createElement("section"); side.className = "mk-side"; side.innerHTML = '<header class="foundry"><button data-action="createCombat">+</button><button data-action="trackerSettings">s</button>Foundry\'s own</header>';
const win = document.createElement("div"); win.className = "application twod12 mk-app"; win.style.cssText = "width:420px;height:660px"; win.innerHTML = '<header class="window-header">Combat Encounters</header><section class="window-content"><header class="foundry">Foundry\'s own</header></section>';
board.append(side, win);
for (const b of side.querySelectorAll("[data-action]")) b.addEventListener("click", () => note("foundry", b.dataset.action));
fire("renderCombatTracker", app(side, false), side); fire("renderCombatTracker", app(win, true), win);
if (S === "gm") side.querySelector('[data-combatant-id="o"]').click();
if (S === "player") side.querySelector('[data-combatant-id="a"]').click();
window.TRK = { log, side, win, combat, list, fire, set };
await document.fonts.ready;
await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
document.body.dataset.ready = "1";
