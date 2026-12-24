// Run with: node tools/tests/run.mjs (or node tools/tests/t650.mjs)
// v0.0.965 (Lucas, n941-order-rows: "the '- AP +' disappear after clicking, it should keep there until i move the mouse away"): in the Order tab every
// draw of the order hid the GM's AP buttons. They stay through a redraw, and go when the mouse is on neither them nor their row.
const settings = { carousel: true, turnOrder: "tab", hudShow: true };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [] }; globalThis.Hooks = { on() {}, once() {} }; globalThis.CONST = { TOKEN_DISPOSITIONS: { FRIENDLY: 1, HOSTILE: -1, NEUTRAL: 0 } };
globalThis.window = { innerWidth: 1000, innerHeight: 800 };
let float = null;
console.error = console.warn = () => {};   // the HUD draws itself too, with no page to draw on
const heard = new Map();
const mk = () => ({ dataset: {}, style: {}, offsetWidth: 90, offsetHeight: 24, addEventListener() {}, querySelector: () => null, remove() {} });
globalThis.document = { getElementById: id => (id === "twod12-apfloat" ? float : null), createElement: mk, body: { append: e => { if (e.id === "twod12-apfloat") float = e; } },
  addEventListener: (t, f) => heard.set(t, f), removeEventListener: t => heard.delete(t) };
const c = { id: "o", isDefeated: false, token: null, actor: { system: {} }, getFlag: (s, k) => ({ ap: 4 })[k] };
const combat = { started: true, round: 1, combatants: { get: id => (id === "o" ? c : null) } };
globalThis.game = { settings: { get: (s, k) => settings[k] ?? "", register() {} }, user: { isGM: true, id: "u" }, combat };
const K = await import("../../module/carousel.mjs");
const row = id => ({ dataset: { combatantId: id }, classList: { contains: x => x === "it-c" }, getBoundingClientRect: () => ({ left: 100, right: 300, top: 50, width: 200, height: 20, bottom: 70 }) });
const on = (sel, id) => ({ closest: s => (s.split(", ").includes(sel) ? { dataset: { combatantId: id } } : null) });
const TAB = ".h3-p-init [data-combatant-id]", FLOAT = "#twod12-apfloat", wait = ms => new Promise(r => setTimeout(r, ms));
const move = async t => { heard.get("pointermove")?.({ target: t }); await wait(260); return float.style.display; };
K.plateEnter(row("o"), combat);
console.log("the mouse on a row:", float.style.display);
K.renderCarousel();   // what a click on AP + or - ends in
console.log("the order drawn again:", float.style.display);
console.log("the mouse on the buttons:", await move(on(FLOAT)), "| on the row, drawn anew:", await move(on(TAB, "o")));
console.log("elsewhere:", await move(on("x")), "| and nothing listens any more:", !heard.has("pointermove"));
K.plateEnter(row("o"), combat);
console.log("on another row:", await move(on(TAB, "b")));
K.plateEnter(row("o"), combat); settings.turnOrder = "strip"; settings.carousel = false; K.renderCarousel();
console.log("the order hidden:", float.style.display);
K.plateEnter(row("o"), combat); settings.turnOrder = "tab"; game.combat = null; K.renderCarousel();
console.log("the fight over:", float.style.display);
