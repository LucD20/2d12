// Run with: node tools/tests/run.mjs t808 (or node tools/tests/t808.mjs)
// v0.1.75 (Lucas, 2026-12-31): a token's bars have no break and a bronze line between Vigor and Resolve; the condition discs stand over Foundry's frame.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.Hooks ??= { on() {}, once() {} }; globalThis.foundry ??= { utils: {}, applications: { api: {} } };
const S = await import(ROOTURL + "module/healthshape.mjs"), H = await import(ROOTURL + "module/tokenhalo.mjs"), M = await import(ROOTURL + "module/mapmark.mjs");
let fails = 0; const say = (label, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}: ${JSON.stringify(got)}${ok ? "" : ` (should be ${JSON.stringify(want)})`}`); };
const h = { v: 0, vm: 22, g: 9, gm: 16, r: 0, rm: 12, nl: 3 };
for (const size of ["t100", "t50"]) {
  const svg = S.mapSvg(size, 104, h).svg, l = S.shapeSlots(size, 104, h), m = svg.match(/class="hs-sep" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/);
  say(`${size}: no break at 0, a line between the two that covers neither`, [/class="hs-shard"|<mask/.test(svg), +m[1] >= l.v.x + l.v.w && +m[1] + +m[2] <= l.r.x], [false, true]);
}
say("the sheet and the HUD keep the break, with no such line", ["sheet", "hud"].map(z => { const i = S.shapeSvg(z, 300, h).inner; return [/hs-shard/.test(i), /hs-sep/.test(i)]; }), [[true, false], [true, false]]);
const beside = [{ x: 200, y: 100, w: 100, h: 100 }];   // a token on 100,100 of 100 px, another right beside it
say("a disc over the frame: clear of the other token; on it; on it while its own token is in use", [H.haloUp(100, 100, 12.5, beside), H.haloUp(212, 150, 12.5, beside), H.haloUp(212, 150, 12.5, beside, true)], [true, false, true]);
say("its tier is over every Foundry layer (one raised to 9000 too)", [M.zAbove(M.Z.DISCS, [0, 200, 1000]) > 1000, M.zAbove(M.Z.DISCS, [9000]) > 9000, M.Z.DISCS > M.FLOOR_MAX], [true, true, true]);

// tokenhalo.mjs itself on a made-up canvas: one token with one condition
class Node { constructor(texture) { this.children = []; this.visible = true; this.texture = texture; this.anchor = { set() {} }; this.scale = { set() {} }; this.position = { set: (x, y) => { this.x = x; this.y = y; } }; } addChild(...c) { for (const x of c) { x.parent = this; this.children.push(x); } return c[0]; } removeChild(c) { this.children = this.children.filter(x => x !== c); } destroy() { this.destroyed = true; } addChildAt(c) { return this.addChild(c); } }
class Gfx extends Node { lineStyle() { return this; } beginFill() { return this; } drawCircle() { return this; } endFill() { return this; } drawRoundedRect() { return this; } }
const tex = { baseTexture: { uid: 1, valid: true, resource: { src: "icons/a.webp" } }, frame: { x: 0, y: 0 }, width: 10, height: 10 };
globalThis.PIXI = { Container: Node, Graphics: Gfx, Sprite: Node, Text: Node, RenderTexture: { create: () => ({}) } };
const hooks = {}; globalThis.Hooks = { on: (k, f) => { (hooks[k] ??= []).push(f); }, once() {} };
let tick = null; const primary = new Node(), inter = new Node(), fx = new Node(); fx.addChild(new Node(tex));
const token = { id: "a", x: 100, y: 100, w: 100, h: 100, visible: true, effects: fx, document: { width: 1, height: 1 }, targeted: new Set(), actor: { effects: [], temporaryEffects: [] } };
const other = { id: "b", x: 100, y: 0, w: 100, h: 100, visible: true, document: {} };   // right above it: the first disc stands at the top
globalThis.canvas = { primary, interface: inter, app: { renderer: { render() {} }, ticker: { add: f => { tick = f; }, remove() {} } }, dimensions: { size: 100 }, tokens: { placeables: [token] } };
H.registerTokenHalo();
for (const f of hooks.canvasReady ?? []) f();
const state = () => { tick(); return [primary.children.map(c => c.visible), inter.children.map(c => c.visible)]; };
say("alone: the disc over the frame, the one among the pictures hidden", state(), [[false], [true]]);
canvas.tokens.placeables.push(other); say("another token where the disc is: among the pictures", state(), [[true], [false]]);
token.controlled = true; say("its token selected: over the frame", state(), [[false], [true]]);
token.visible = false; say("its token not seen: neither", state(), [[false], [false]]);
for (const f of hooks.destroyToken) f(token); say("its token gone: none left", [primary.children.length, inter.children.length], [0, 0]);
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
