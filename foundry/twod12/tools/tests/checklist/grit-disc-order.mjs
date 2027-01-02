// foundry/tested-by-code.md, grit-disc-order (found by grit-bars, step 5: "Beside the orc, no disc covers the orc's picture"). Live: live-tests/recipes-h.mjs, grit-bars#5.beside and on.
// Do: Put a creature with three conditions at the right of another, whichever came first, then with one of them higher up. Expect: no disc covers the other's picture; each is still seen on the map.
// Do: Move it away. Expect: its discs are over the frame and the bars again.
// The system's own tokenhalo.mjs on a made-up map. Foundry draws the pictures by their elevation, their layer (tiles 500, drawings 600, tokens 700), then `sort`: 0 for every token a script
// makes, higher for one dropped later. What is equal in all three stands in the order it was added, so a disc equal to a token counts as over it.
import { check, note, done, ROOTURL } from "./_kit.mjs";
const hooks = {}; globalThis.Hooks = { on: (k, f) => { (hooks[k] ??= []).push(f); }, once() {} }; globalThis.foundry ??= { utils: {}, applications: { api: {} } };
class Node { constructor(texture) { Object.assign(this, { children: [], visible: true, texture, x: 0, y: 0, anchor: { set() {} }, scale: { set() {} } }); this.position = { set: (x, y) => { this.x = x; this.y = y; } }; } addChild(...c) { for (const x of c) { x.parent = this; this.children.push(x); } return c[0]; } addChildAt(c) { return this.addChild(c); } removeChild(c) { this.children = this.children.filter(x => x !== c); } destroy() { this.destroyed = true; } }
class Mesh extends Node { elevation = 0; sort = 0; sortLayer = 0; }
class Gfx extends Node { lineStyle() { return this; } beginFill() { return this; } drawCircle() { return this; } endFill() { return this; } drawRoundedRect() { return this; } }
globalThis.PIXI = { Container: Node, Graphics: Gfx, Sprite: Node, Text: Node, RenderTexture: { create: () => ({}) } }; foundry.canvas = { primary: { PrimarySpriteMesh: Mesh } };
const H = await import(`${ROOTURL}module/tokenhalo.mjs`);

const pic = uid => ({ baseTexture: { uid, valid: true, resource: { src: `icons/${uid}.webp` } }, frame: { x: 0, y: 0 }, width: 10, height: 10 });
const tokenAt = (id, x, o, n) => { const effects = new Node(); for (let i = 0; i < n; i++) effects.addChild(new Node(pic(i + 1))); return { id, x, y: 300, w: 100, h: 100, visible: true, effects, targeted: new Set(), document: { width: 1, height: 1, elevation: o.up ?? 0 }, mesh: { sort: o.sort ?? 0, elevation: o.up ?? 0, sortLayer: 700 }, actor: { effects: [], temporaryEffects: [] } }; };
const place = m => [m.elevation, m.sortLayer, m.sort], after = (a, b) => { const i = [0, 1, 2].find(k => place(a)[k] !== place(b)[k]); return i === undefined || place(a)[i] > place(b)[i]; };
let step = null; H.registerTokenHalo();
const show = (...tokens) => { const primary = new Node(), top = new Node(); globalThis.canvas = { primary, interface: top, app: { renderer: { render() {} }, ticker: { add: f => { step = f; }, remove() {} } }, dimensions: { size: 100 }, tokens: { placeables: tokens } }; for (const f of hooks.canvasReady) f(); step(); return { primary, top }; };
const on = (s, t) => s.visible && s.x - 12.5 < t.x + t.w && s.x + 12.5 > t.x && s.y + 12.5 > t.y && s.y - 12.5 < t.y + t.h;
/** Durgan at the orc's right: his discs that lie on the orc, those drawn over its picture, and those under a tile or a drawing of the ground. */
function beside(durgan, orc) {
  const o = tokenAt("orc", 300, orc, 0), d = tokenAt("dur", 400, durgan, 3), { primary, top } = show(o, d), lie = primary.children.filter(s => on(s, o)), low = Math.min(o.mesh.elevation, d.mesh.elevation);
  return { lie: lie.length, over: lie.filter(s => after(s, o.mesh)).length + top.children.filter(s => on(s, o)).length, lost: lie.filter(s => !after(s, { elevation: low, sortLayer: 600, sort: 99 })).length };
}
for (const [how, durgan, orc] of [["Durgan put on the map before the orc", { sort: 1 }, { sort: 2 }], ["Durgan put on the map after the orc", { sort: 2 }, { sort: 1 }], ["both with the same sort (made by a script)", {}, {}],
  ["Durgan 5 squares up", { up: 5, sort: 2 }, { sort: 1 }], ["the orc 5 squares up", { sort: 2 }, { up: 5, sort: 1 }]]) {
  const r = beside(durgan, orc);
  check(`${how}: some discs lie on the orc's square, and none covers the orc's picture`, r.lie > 0 && r.over === 0, r);
  check(`${how}: they are still over the map's tiles and drawings`, r.lie > 0 && r.lost === 0, r);
}
// the orc rises while Durgan stays: the discs are put in their place again
{ const o = tokenAt("orc", 300, { up: 5 }, 0), d = tokenAt("dur", 400, { up: 5 }, 3), { primary } = show(o, d), over = () => primary.children.filter(s => on(s, o) && after(s, o.mesh)).length, first = over(); o.mesh.elevation = 0; step(); check("the orc comes down beside him: still none covers it", !first && !over(), [first, over()]); }
// on none: as v0.1.75
{ const { primary, top } = show(tokenAt("orc", 300, {}, 0), tokenAt("dur", 900, {}, 3)); check("away from the orc: all three over the frame and the bars, none among the pictures", top.children.filter(s => s.visible).length === 3 && !primary.children.some(s => s.visible), [top.children.length, primary.children.length]); }
done();
