// Run with: node tools/tests/run.mjs t81
// Floating texts on tokens (v0.0.604: a cut and one clean number; v0.0.934: one column for all of a token's texts, so none covers another).
const hooks = {}, settings = { floatText: true, floatStyle: "slash", mapMotion: true }, log = [];
globalThis.Hooks = { on: (n, f) => (hooks[n] ??= []).push(f), once: () => {} };
globalThis.game = { settings: { register() {}, get: (_ns, k) => settings[k] }, user: { isGM: true } };
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)), hasProperty: (o, p) => p.split(".").reduce((a, k) => (a && k in a ? a[k] : undefined), o) !== undefined } };
globalThis.CONST = { TEXT_ANCHOR_POINTS: { TOP: 1, BOTTOM: 2 } };
const kids = [];
globalThis.canvas = { grid: { size: 100 }, interface: { children: kids, createScrollingText: (_c, text) => log.push(`plain ${text}`), addChild: o => kids.push(o), removeChild: o => kids.splice(kids.indexOf(o), 1) }, app: { ticker: { add() {}, remove() {} } } };
globalThis.PIXI = {};
let coreCalls = 0;
class ActiveEffect { _displayScrollingStatus() { coreCalls++; } }
globalThis.CONFIG = { ActiveEffect: { documentClass: ActiveEffect } };
const F = await import(new URL("../../module/floattext.mjs", import.meta.url).href);
const text = l => l.map(v => v.text).join(" | ") || "(none)";

console.log("--- 1. One number's motion");
const f = t => F.calloutFrame(t);
console.log("start, hold, rise and fade, done:", f(0).scale.toFixed(2), f(200).scale.toFixed(2), f(200).dy, f(800).dy < 0, f(800).alpha < 1, f(1000).done);

console.log("--- 2. The places in a column");
console.log("three at once:", F.columnPlaces([{ h: 30 }, { h: 30 }, { h: 30 }]).join(), "| two heights:", F.columnPlaces([{ h: 40 }, { h: 30 }]).join());
console.log("the newest rises first: it pushes the older:", F.columnPlaces([{ h: 30, out: 0 }, { h: 30, out: 26 }]).join(), "| none comes back:", F.columnPlaces([{ h: 30, at: 90 }, { h: 30 }]).join());
const q = [{ kind: "fx" }, { kind: "guard" }];
console.log("a number goes in first:", F.nextInLine(q, 0), "| an effect waits while the column is full:", F.nextInLine([{ kind: "fx" }], F.timing.max), "| a number never waits:", F.nextInLine(q, F.timing.max));

console.log("--- 3. An effect that gives Guard, a hit on both pools and nine conditions, all at once (Lucas, 2026-12-24)");
F.renderers.line = t => { const view = { text: t.text, destroyed: false, position: { set(x, y) { view.y = y; } } }; view.parent = canvas.interface; return { view, h: 29, frame: (ms, d) => { const c = F.calloutFrame(ms, d); return { ...c, out: -c.dy }; }, show() {}, destroy() { view.destroyed = true; } }; };
F.renderers.hit = (tk, t) => { if (t.kind === "damage") log.push(`hit ${t.text}`); };
F.registerFloatText();
const token = { id: "a", x: 0, y: 0, w: 100, h: 100, center: { x: 50, y: 50 }, visible: true, document: { hidden: false } };
const A = { system: { damage: { bodyLethal: 0, mindLethal: 0 }, guard: 0 }, getActiveTokens: () => [token] };
const change = (sys, options = {}) => { const c = { system: sys }; hooks.preUpdateActor[0](A, c, options); Object.assign(A.system.damage, sys.damage ?? {}); if ("guard" in sys) A.system.guard = sys.guard; hooks.updateActor[0](A, c, options); };
const fx = name => ({ name, parent: A, disabled: false, img: "" });
let now = 1000, worst = Infinity, most = 0; const seen = new Set();
const run = ms => { for (let t = 0; t < ms; t += 16) { now += 16; F.stepColumns(now, 16); const up = kids.filter(v => (v.alpha ?? 1) > 0.5).sort((a, b) => a.y - b.y); most = Math.max(most, up.length); for (const v of up) seen.add(v.text); for (let i = 1; i < up.length; i++) worst = Math.min(worst, up[i].y - up[i - 1].y); } };
hooks.createActiveEffect[0](fx("Shield of Faith")); change({ guard: 4 }); run(400);
console.log("Shield of Faith and its Guard:", text(kids), "| apart by at least half a line while one comes in:", worst >= 14.5, "| a whole line once in:", Math.abs(kids[0].y - kids[1].y) >= 28);
run(2600); worst = Infinity; seen.clear(); most = 0;
change({ damage: { bodyLethal: 7, mindLethal: 5 } }); for (const n of ["Prone", "Slowed", "Dazed", "Judged", "Bleeding 3", "Weakened", "Blinded", "Aim", "Hidden"]) hooks.createActiveEffect[0](fx(n));
run(6000);
console.log("all shown:", seen.size, "| at most at once:", most, "| closest two that can be read:", worst >= 14.5 ? "apart" : `over each other (${worst.toFixed(1)})`, "| left:", kids.length, "|", log.splice(0).join(", "));
hooks.deleteActiveEffect[0](fx("Prone")); hooks.createActiveEffect[0](fx("Marked")); run(300);
console.log("a loss goes down, a gain up:", kids.map(v => `${v.text} ${v.y > 50 ? "under" : "over"}`).join(" | ")); run(3000);
change({ damage: { bodyLethal: 21 } }, { twod12Crit: true }); let crit = null; const line0 = F.renderers.line; F.renderers.line = t => { crit = t; return line0(t); }; run(100);
console.log("a Critical's number knows it:", crit?.crit, crit?.color === F.COLORS.crit); run(3000);
settings.floatStyle = "plain"; change({ damage: { bodyLethal: 25 } }); run(100); console.log("numbers only: no cut:", text(kids), "|", log.splice(0).join() || "no hit"); run(3000);
settings.mapMotion = false; hooks.createActiveEffect[0](fx("Still")); change({ guard: 9 }); run(200); console.log("no motion: still apart:", Math.abs(kids[0].y - kids[1].y) >= 28); F.clearColumns(); console.log("the canvas goes: left", kids.length);

console.log("--- 4. When ours can't be drawn");
globalThis.PIXI = undefined; F.floatOver(A, [{ text: "\u221220", color: F.COLORS.body, kind: "damage" }]); console.log("no PIXI:", log.splice(0).join(" | "));
globalThis.PIXI = {}; const warn = console.warn; console.warn = () => {}; F.renderers.line = () => { throw new Error("boom"); }; settings.floatStyle = "plain";
F.floatOver(A, [{ text: "\u22125", color: F.COLORS.body, kind: "damage" }]); run(50); console.warn = warn; console.log("an error:", log.splice(0).join(" | "));
F.silenceCoreText();
const e = new ActiveEffect(); e._displayScrollingStatus(true); console.log("Foundry's own status text is off while ours is on:", coreCalls === 0);
settings.floatText = false; e._displayScrollingStatus(true); console.log("and back when ours is off:", coreCalls === 1);
