// Run with: node tools/tests/run.mjs (or node tools/tests/t565.mjs)
// v0.0.840 (Lucas, checklist on v0.0.835: "clicking to lean stopped working"): Leaning's corners are PIXI children of one layer, and the layer
// was eventMode "none". PIXI's hit test (EventBoundary, 7.4) drops a "none" object with all its children, so no corner took a click. The layer
// is "passive" now. This test draws the corners with a small stand-in for PIXI, applies PIXI's rule to them, and clicks one.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

// PIXI's rule (EventBoundary#_interactivePrune and #hitTestRecursive, 7.4): can a click reach this object, through its parents?
const pruned = o => !o || o.visible === false || o.eventMode === "none" || (o.eventMode === "passive" && o.interactiveChildren === false);
const reachable = o => { for (let p = o; p; p = p.parent) if (pruned(p)) return false; return o.eventMode === "static" || o.eventMode === "dynamic"; };

class Node_ {
  constructor() { this.children = []; this.parent = null; this.eventMode = "auto"; this.interactiveChildren = true; this.handlers = {}; this.position = { set: (x, y) => { this.x = x; this.y = y; } }; }
  addChild(c) { c.parent = this; this.children.push(c); return c; }
  removeChildren() { const all = this.children.splice(0); for (const c of all) c.parent = null; return all; }
  on(ev, fn) { this.handlers[ev] = fn; return this; }
  destroy() { this.destroyed = true; }
}
class Graphics extends Node_ { lineStyle() { return this; } beginFill() { return this; } drawCircle() { return this; } endFill() { return this; } moveTo() { return this; } lineTo() { return this; } }   // v0.0.843: the brackets are lines
const host = new Node_(); host.eventMode = "passive";   // Foundry's interface group
const hooks = {}, updates = [];
globalThis.PIXI = { Container: Node_, Graphics, Circle: class { constructor(x, y, r) { this.r = r; } }, Rectangle: class { constructor(x, y, w, h) { Object.assign(this, { x, y, w, h }); } } };
globalThis.Hooks = { on: (h, f) => { (hooks[h] ??= []).push(f); } };
globalThis.foundry = { utils: {} };
const actor = { effects: [], items: [], documentName: "Actor" };
const doc = { id: "t1", x: 200, y: 300, width: 1, height: 1, isOwner: true, flags: {}, actor,
  getFlag(s, k) { return this.flags[s]?.[k]; },
  async update(ch, opts) { updates.push({ ch: JSON.parse(JSON.stringify(ch)), kind: opts?.twod12Move }); if ("x" in ch) this.x = ch.x; if ("y" in ch) this.y = ch.y; for (const [k, v] of Object.entries(ch)) if (k === "flags.twod12.lean") (this.flags.twod12 ??= {}).lean = v; } };
globalThis.canvas = { ready: true, grid: { isSquare: true, size: 100 }, interface: host, stage: host, tokens: { controlled: [{ document: doc, actor }] }, walls: { placeables: [] } };
globalThis.game = { user: { isGM: true, isActiveGM: true, id: "u1" }, settings: { get: () => null } };

const RQ = await import(new URL("module/rulequery.mjs", ROOTURL));
const L = await import(new URL("module/lean.mjs", ROOTURL));
L.registerLeanHooks();
console.log("--- the corners of a Leaning creature");
const leaningFx = { name: "Leaning", disabled: false, flags: { twod12: { rules: [{ ruleType: "coreBehavior", behavior: "cornerPeek" }] } }, system: {} };
const draw = async () => { for (const f of hooks.controlToken ?? []) f(); await new Promise(r => setTimeout(r, 0)); };
await draw();
const layerOf = () => host.children.find(c => c.children.length || c.eventMode !== "auto") ?? host.children[0];
console.log("not Leaning: corners drawn:", host.children.reduce((n, c) => n + c.children.length, 0));
actor.effects = [leaningFx];
console.log("the creature reads as Leaning (cornerPeek):", RQ.hasCore(actor, "cornerPeek"));
await draw();
const layer = layerOf(), dots = layer?.children ?? [];
console.log("Leaning: corners drawn:", dots.length, "| the layer's eventMode:", layer?.eventMode, "| each corner's:", [...new Set(dots.map(d => d.eventMode))].join());
console.log("a click reaches each corner (PIXI's rule, through the layer):", dots.map(reachable).join(), "| the layer itself takes none:", !reachable(layer));
layer.eventMode = "none"; console.log("with the layer at \"none\" (as it was) a click reaches:", dots.filter(reachable).length, "of", dots.length); layer.eventMode = "passive";

console.log("--- a click on a corner leans the token");
globalThis.canvas.walls = { placeables: [] };
let stopped = 0;
dots[2].handlers.pointerdown({ stopPropagation: () => { stopped++; } });
await new Promise(r => setTimeout(r, 30));
const moved = updates.filter(u => "x" in u.ch);
console.log("the click stops there (the token under it isn't clicked):", stopped === 1, "| updates:", updates.length, "| every one is the lean nudge:", updates.every(u => u.kind === "lean"));
console.log("the token went toward the bottom-right corner:", moved.length > 0 && doc.x > 200 && doc.y > 300, "| the flag:", doc.flags.twod12?.lean?.corner, JSON.stringify(doc.flags.twod12?.lean?.home));

console.log("--- wired");
const lean = src("module/lean.mjs"), mods = fs.readdirSync(new URL("module/", ROOTURL)).filter(f => f.endsWith(".mjs"));
console.log("lean.mjs: the layer is passive, a corner static:", lean.includes('layer.eventMode = "passive"') && lean.includes('g.eventMode = "static"') && !lean.includes('layer.eventMode = "none"'));
// no other overlay holds a clickable child under a "none" layer
const risky = mods.filter(f => { const s = src("module/" + f); return /eventMode = "(static|dynamic)"/.test(s) && /layer\.eventMode = "none"/.test(s); });
console.log("modules with a clickable child and a \"none\" layer:", risky.length ? risky.join() : "none");
