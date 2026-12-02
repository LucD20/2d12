// v0.0.613 (checklist hit-slam-float: "the token stayed on its old square, slightly off; its HP and overlays were on the right square until it
// moved again"): a collision's jolt is an offset from the token's own position, read every frame, and at its end Foundry places the mesh
// (its position refresh); it no longer puts back the position saved at the start (the old square, the token still sliding).
globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { register() {}, get: () => true }, user: { id: "u1", isGM: true } };
globalThis.matchMedia = () => ({ matches: false });
globalThis.performance ??= { now: () => Date.now() };
let clock = 0;
const steps = new Set();
const ticker = { add(f) { steps.add(f); }, remove(f) { steps.delete(f); } };
globalThis.performance.now = () => clock;
class G { constructor() { this.children = []; } clear() { return this; } lineStyle() { return this; } beginFill() { return this; } drawCircle() { return this; } endFill() { return this; } moveTo() { return this; } lineTo() { return this; } destroy() { this.destroyed = true; } }
globalThis.PIXI = { Graphics: G };
const host = { children: [], addChild(o) { this.children.push(o); o.parent = this; return o; }, removeChild(o) { this.children = this.children.filter(x => x !== o); } };
globalThis.canvas = { interface: host, stage: { pivot: { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } } }, grid: { size: 100 }, app: { ticker } };
const { fileURLToPath } = await import("node:url");
const ROOTURL = new URL("../../", import.meta.url).href;
const IX = await import(ROOTURL + "module/impactfx.mjs");
const AC = globalThis.AudioContext; globalThis.AudioContext = undefined;

const pos = () => ({ x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } });
function makeToken(x, y) {
  const refreshed = [];
  const mesh = { position: pos(), scale: { x: 1, y: 1, set(a, b) { this.x = a; this.y = b; } } };
  Object.defineProperty(mesh, "x", { get() { return this.position.x; }, set(v) { this.position.x = v; } });
  Object.defineProperty(mesh, "y", { get() { return this.position.y; }, set(v) { this.position.y = v; } });
  const t = { x, y, w: 100, h: 100, mesh, refreshed, renderFlags: { set(f) { refreshed.push(Object.keys(f).join("+")); mesh.position.set(t.x + 50, t.y + 50); } } };
  mesh.position.set(x + 50, y + 50);
  return t;
}
const run = (ms, each = () => {}) => { const c0 = clock; for (let t = 0; t <= ms; t += 16) { clock = c0 + t; each(t); for (const f of [...steps]) f(); } clock += 16; };

console.log("1. joltAt:", JSON.stringify(IX.joltAt(300, 200, { x: 50, y: 50 }, 6, -2)));

// 2. a wall slam while the token still slides from (0,0) to (300,0): the mesh follows it, and ends on the new square
const a = makeToken(0, 0);
IX.playWallSlam(a, { dx: 1, dy: 0 });
let maxOff = 0;
run(260, t => { a.x = Math.min(300, t * 2); if (t < 200) maxOff = Math.max(maxOff, a.mesh.x - (a.x + 50)); });
console.log("2. wall slam during the slide: mesh at", a.mesh.x, a.mesh.y, "| token at", a.x + 50, a.y + 50, "| on the new square:", a.mesh.x === a.x + 50 && a.mesh.y === 50, "| jolted:", maxOff > 0, "| Foundry asked to refresh:", a.refreshed.join(", "), "| scale back:", a.mesh.scale.x, a.mesh.scale.y);

// 3. a creature slam: the struck one is pushed to a new square in the same moment
const m = makeToken(0, 0), h = makeToken(100, 0);
IX.playCreatureSlam(m, h, { dx: 1, dy: 0 });
run(260, () => { h.x = 200; });
console.log("3. creature slam: the struck token's mesh", h.mesh.x, "on its new square:", h.mesh.x === 250, "| refresh:", h.refreshed.length > 0, "| the mover's:", m.mesh.x === 50);

// 4. a hit slash: the jolt follows the token too
const s = makeToken(0, 0);
IX.playHitSlash(s, {});
run(320, () => { s.x = 100; });
console.log("4. hit slash: mesh", s.mesh.x, "on the token:", s.mesh.x === 150, "| refresh:", s.refreshed.length > 0);
globalThis.AudioContext = AC;
