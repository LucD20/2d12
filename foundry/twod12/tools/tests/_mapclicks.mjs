// For a test: a real map picker (Pushed, Slid, Reposition...) with its squares clicked: clicks([[col, row], ...], fn) runs fn and clicks them in order.
// a map to draw on that keeps nothing: the pickers draw while they are open; their squares are clicked as in _c-magic.mjs K.clicks
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === "then" ? undefined : any), apply: () => any, construct: () => any, set: () => true });
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 800 };
export const clicks = async (squares, fn) => {
  const old = { document: globalThis.document, PIXI: globalThis.PIXI, on: canvas.stage.on, off: canvas.stage.off, view: canvas.app.view, iface: canvas.interface }, hs = new Set(), wait = ms => new Promise(r => setTimeout(r, ms));
  globalThis.document = any; globalThis.PIXI = any; canvas.app.view = { style: {} }; canvas.interface = any;
  canvas.stage.on = (n, h) => { if (n === "pointerdown") hs.add(h); }; canvas.stage.off = (n, h) => hs.delete(h);
  let over = false; const run = fn().finally(() => { over = true; }), left = [...squares];
  for (let i = 0; i < 400 && !over && left.length; i++) { await wait(5); const h = [...hs].at(-1); if (h) { const [x, y] = left.shift(); h({ button: 0, getLocalPosition: () => ({ x: x * 100 + 50, y: y * 100 + 50 }), target: { tagName: "CANVAS" } }); } }
  try { return await run; } finally { globalThis.document = old.document; globalThis.PIXI = old.PIXI; canvas.stage.on = old.on; canvas.stage.off = old.off; canvas.app.view = old.view; canvas.interface = old.iface; }
};
