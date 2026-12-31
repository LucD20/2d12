// A finding of grit-bars, step 5 ("Beside the orc, no disc covers the orc's picture"), red on purpose until it is decided (its name begins with "_", so t637 doesn't run it).
// Run: node foundry/twod12/tools/tests/checklist/_grit-disc-order.mjs
// The system's own tokenhalo.mjs on a made-up map: Durgan with three conditions at the right of an orc, nothing selected. Foundry draws the tokens' pictures by their elevation, their
// layer, then `sort`, and a token dropped later has a higher sort. A disc that lies on another token goes among the pictures at its own token's sort + 0.5.
import { check, note, done, ROOTURL } from "./_kit.mjs";
const hooks = {}; globalThis.Hooks = { on: (k, f) => { (hooks[k] ??= []).push(f); }, once() {} }; globalThis.foundry ??= { utils: {}, applications: { api: {} } };
class Node { constructor(texture) { Object.assign(this, { children: [], visible: true, texture, x: 0, y: 0, anchor: { set() {} }, scale: { set() {} } }); this.position = { set: (x, y) => { this.x = x; this.y = y; } }; } addChild(...c) { for (const x of c) { x.parent = this; this.children.push(x); } return c[0]; } addChildAt(c) { return this.addChild(c); } removeChild(c) { this.children = this.children.filter(x => x !== c); } destroy() { this.destroyed = true; } }
class Mesh extends Node { elevation = 0; sort = 0; sortLayer = 0; }
class Gfx extends Node { lineStyle() { return this; } beginFill() { return this; } drawCircle() { return this; } endFill() { return this; } drawRoundedRect() { return this; } }
globalThis.PIXI = { Container: Node, Graphics: Gfx, Sprite: Node, Text: Node, RenderTexture: { create: () => ({}) } }; foundry.canvas = { primary: { PrimarySpriteMesh: Mesh } };
const H = await import(`${ROOTURL}module/tokenhalo.mjs`);

const pic = uid => ({ baseTexture: { uid, valid: true, resource: { src: `icons/${uid}.webp` } }, frame: { x: 0, y: 0 }, width: 10, height: 10 });
const tokenAt = (id, x, sort, n) => { const effects = new Node(); for (let i = 0; i < n; i++) effects.addChild(new Node(pic(i + 1))); return { id, x, y: 300, w: 100, h: 100, visible: true, effects, targeted: new Set(), document: { width: 1, height: 1 }, mesh: { sort, elevation: 0, sortLayer: 700 }, actor: { effects: [], temporaryEffects: [] } }; };
let step = null; H.registerTokenHalo();
/** The discs that lie on the orc and are drawn after (over) the orc's picture. */
function covering(sortDurgan, sortOrc) {
  const orc = tokenAt("orc", 300, sortOrc, 0), dur = tokenAt("dur", 400, sortDurgan, 3), primary = new Node(), top = new Node();
  globalThis.canvas = { primary, interface: top, app: { renderer: { render() {} }, ticker: { add: f => { step = f; }, remove() {} } }, dimensions: { size: 100 }, tokens: { placeables: [orc, dur] } };
  for (const f of hooks.canvasReady) f(); step();
  const on = s => s.visible && s.x - 12.5 < orc.x + orc.w && s.x + 12.5 > orc.x && s.y + 12.5 > orc.y && s.y - 12.5 < orc.y + orc.h;
  return { lie: primary.children.filter(on).length, over: primary.children.filter(s => on(s) && s.sort > orc.mesh.sort).length + top.children.filter(on).length };
}
const first = covering(1, 2), last = covering(2, 1), same = covering(0, 0);
note(`discs on the orc's square, and those over its picture: Durgan placed first ${JSON.stringify(first)}, placed last ${JSON.stringify(last)}, both with the same sort ${JSON.stringify(same)}`);
check("three conditions: some discs lie on the orc's square", first.lie > 0);
check("Durgan placed on the map before the orc: no disc covers the orc's picture", first.over === 0, first);
check("Durgan placed after the orc: no disc covers the orc's picture", last.over === 0, last);
done();
