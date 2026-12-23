// The live placement of an area (template.mjs startTemplate) in hud.html, on a map of stand-ins: no picture of the map, only the bar and the side view.
//   hud.html?s=area (a 3 Burst within 10), s=areaself (a 2 Emanation around its user), s=areacone (a Cone 5, over a creature 3 up); window.AREA: { move(col, row), click(col, row), out (the outcome) }
const GS = 100;
export async function start(root, main, S, IMG) {
  // stand-ins for Foundry's drawing: anything can be called on them, nothing is drawn
  const none = () => {}, dumb = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "then" ? undefined : k === "removeChildren" ? () => [] : dumb()), apply: () => dumb(), set: () => true });
  const gfx = class { constructor() { return dumb(); } };
  globalThis.PIXI = { Graphics: gfx, Container: gfx, Text: gfx, TextStyle: class {} };
  const G = (globalThis.game ??= {}); G.user = { id: "u", isGM: true, targets: new Set() }; G.settings ??= { get: (m, k) => ({ lightDimBelow: 0.7, lightDarkBelow: 0.4 })[k] }; G.combat = null;
  globalThis.ui ??= {}; ui.windows = {}; ui.notifications = { info: m => console.log("info:", m), warn: m => console.log("warn:", m) };
  globalThis.CONST ??= {}; globalThis.CONFIG ??= {}; globalThis.fromUuidSync ??= () => null;
  const tok = (name, col, row, up, w, side) => { const t = { id: name, name, visible: true, isOwner: true, x: col * GS, y: row * GS, w: w * GS, h: w * GS,
    document: { id: name, uuid: name, x: col * GS, y: row * GS, width: w, height: w, elevation: up * 5, hidden: false, disposition: side, testUserPermission: () => true },
    actor: { uuid: `a-${name}`, name, statuses: new Set(), system: {}, items: [], effects: [], appliedEffects: [], getFlag: none, testUserPermission: () => true }, setTarget: none }; t.document.object = t; t.document.actor = t.actor; return t; };
  const me = tok("Aveline", 4, 5, 0, 1, 1), list = [me, tok("Orc Warrior", 7, 4, 0, 1, -1), tok("Ogre Chieftain", 9, 4, 0, 2, -1), tok("Harpy", 8, 6, 3, 1, -1), tok("Durgan", 6, 6, 0, 1, 1)];
  const on = {};
  globalThis.foundry ??= { applications: { instances: new Map() } };
  globalThis.canvas = { ready: true, environment: { darknessLevel: 0, globalLightSource: { active: true } }, scene: { environment: { darknessLevel: 0, globalLight: { enabled: true } }, grid: { distance: 5 }, levels: new Map(), regions: [], createEmbeddedDocuments: async () => [{}] }, dimensions: { distance: 5 }, app: { view: document.createElement("canvas") },
    grid: { size: GS, isSquare: true, distance: 5, getOffset: ({ x, y }) => ({ i: Math.floor(y / GS), j: Math.floor(x / GS) }), getTopLeftPoint: ({ i, j }) => ({ x: j * GS, y: i * GS }), getCenterPoint: ({ i, j }) => ({ x: j * GS + GS / 2, y: i * GS + GS / 2 }) },
    tokens: { placeables: list, controlled: [me] }, walls: { placeables: [] }, tiles: { placeables: [] }, regions: { placeables: [] },
    stage: { on: (k, f) => { on[k] = f; }, off: k => { delete on[k]; }, addChild: none }, interface: { addChild: none }, controls: { addChild: none }, primary: { addChild: none } };
  const slot = root.querySelector(".hb-ask"), side = main.querySelector(".h3-side");
  globalThis.__twod12Hud = { hudAskSlot: () => slot, hudAsking: b => { root.classList.toggle("asking-side", b); side.classList.toggle("has-urg", b); } };
  side.classList.add("has-sit", "has-any", "has-urg"); side.dataset.rtab = "sit"; side.querySelector(".h3-sit").classList.add("on", "urg");
  side.querySelectorAll(".h3-rt").forEach(b => b.setAttribute("aria-selected", String(b.dataset.rtab === "sit")));
  const T = await import("../../twod12/module/template.mjs"), at = (col, row) => ({ button: 0, getLocalPosition: () => ({ x: col * GS, y: row * GS }), nativeEvent: {}, clientX: 5, clientY: 5 });
  const A = globalThis.AREA = { out: null, done: false, move: (c, r) => on.pointermove?.(at(c, r)), click: (c, r) => on.pointerdown?.(at(c, r)), walls: canvas.walls.placeables };
  A.run = async (cfg, bane) => { A.out = {}; A.done = false; const p = T.startTemplate({ quick: true, targets: "all", ...cfg }, { token: me, outcome: A.out, act: cfg.act, actUuid: "x", ap: 2, bane }); p.then(() => { A.done = true; }, e => { console.error(e.stack); A.done = true; }); for (let i = 0; i < 60 && !document.querySelector(".twod12-hud .twod12-linebar"); i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 60)); };
  if (S === "area") { await A.run({ shape: "burst", distance: 3, within: 10, act: "Volley" }, true); A.move(8, 5); for (const k of "ee") window.dispatchEvent(new KeyboardEvent("keydown", { key: k }));
    for (let i = 0; i < 60 && !/Bane/.test(document.querySelector(".twod12-hud .lb-text")?.textContent ?? ""); i++) await new Promise(r => setTimeout(r, 50)); }   // until the bar has drawn it
  else if (S === "areacone") { await A.run({ shape: "cone", distance: 5, act: "Fire Breath" }, true); A.move(9.5, 5.5);
    for (let i = 0; i < 60 && !document.querySelector(".twod12-areaside svg"); i++) await new Promise(r => setTimeout(r, 50)); }
  else await A.run({ shape: "emanation", distance: 2, at: "self", act: "War Howl" }, true);
}
