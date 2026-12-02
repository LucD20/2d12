// Run with: node tools/tests/run.mjs t81
// Floating text Option C (v0.0.604): Subtle Slash + Clean Editorial Number (micro-punch, hold, upward fade, multi-pool stagger, fallback to plain).
const hooks = {}, settings = { floatText: true, floatStyle: "slash" };
const log = [];
globalThis.Hooks = { on: (n, f) => (hooks[n] ??= []).push(f), once: () => {} };
globalThis.game = { settings: { register() {}, get: (_ns, k) => settings[k] }, user: { isGM: true } };
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)), hasProperty: (o, p) => p.split(".").reduce((a, k) => (a && k in a ? a[k] : undefined), o) !== undefined } };
globalThis.CONST = { TEXT_ANCHOR_POINTS: { TOP: 1, BOTTOM: 2 } };
globalThis.canvas = {
  grid: { size: 100 },
  interface: { createScrollingText: (_c, text, o) => log.push(`plain ${text} ${o.fill}`), addChild() {} },
  app: { ticker: { add() {}, remove() {} } }
};
globalThis.PIXI = {};
let coreCalls = 0;
class ActiveEffect { _displayScrollingStatus() { coreCalls++; } }
globalThis.CONFIG = { ActiveEffect: { documentClass: ActiveEffect } };

const F = await import(new URL("../../module/floattext.mjs", import.meta.url).href);
F.timing.stagger = 5; F.timing.fxStagger = 5;

console.log("calloutFrame start/hold/fade/done:",
  F.calloutFrame(0).scale.toFixed(2),
  F.calloutFrame(200).scale.toFixed(2),
  F.calloutFrame(200).dy,
  F.calloutFrame(800).dy < 0,
  F.calloutFrame(800).alpha < 1,
  F.calloutFrame(1000).done);

const smite = F.damageTexts({ bodyLethal: 0, mindLethal: 0 }, { bodyLethal: 11, mindLethal: 15 });
const stg = F.calloutStagger(smite);
console.log("Smite multi-pool stagger:", stg.map(s => `${s.text}@y=${s.yOffset},t=${s.delay}`).join(" | "));

F.renderers.slash = (_tok, t, o) => log.push(`slash ${t.text} y=${o.yOffset}`);
const mkActor = id => ({ getActiveTokens: () => [{ id, x: 0, y: 0, center: { x: 50, y: 50 }, visible: true, document: { hidden: false } }] });
const wait = ms => new Promise(r => setTimeout(r, ms));

F.floatOver(mkActor("a"), smite); await wait(40);
console.log("Option C slash renderer:", log.splice(0).join(" | "));

settings.floatStyle = "plain";
F.floatOver(mkActor("b"), [{ text: "\u221220", color: F.COLORS.body, kind: "damage" }]); await wait(40);
console.log("Plain style:", log.splice(0).join(" | "));

settings.floatStyle = "slash"; globalThis.PIXI = undefined;
F.floatOver(mkActor("c"), [{ text: "\u221220", color: F.COLORS.body, kind: "damage" }]); await wait(40);
console.log("No PIXI falls back to plain:", log.splice(0).join(" | "));

globalThis.PIXI = {}; const warn = console.warn; console.warn = () => {};
F.renderers.slash = () => { throw new Error("boom"); };
F.floatOver(mkActor("d"), [{ text: "\u22125", color: F.COLORS.body, kind: "damage" }]); await wait(40);
console.warn = warn;
console.log("Renderer error falls back to plain:", log.splice(0).join(" | "));

F.silenceCoreText();
const e = new ActiveEffect(); e._displayScrollingStatus(true);
console.log("Core status text silenced when ours is on:", coreCalls === 0);
settings.floatText = false; e._displayScrollingStatus(true);
console.log("Core status text restored when ours is off:", coreCalls === 1);
