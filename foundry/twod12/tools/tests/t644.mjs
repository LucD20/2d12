// Run with: node tools/tests/run.mjs t644 (or node tools/tests/t644.mjs)
// v0.0.958 (book, Chapter 3, Cone, Over heads and under feet): a Cone's height is the number in its square of the book's figures, straight and on a corner,
// a larger creature's counted from its top and its bottom; every area over creatures' heads or under their feet: the same squares, never its own height.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { applications: { api: { ApplicationV2: class {} } }, utils: {} };
const G = await import(ROOTURL + "module/areageom.mjs"), AP = await import(ROOTURL + "module/areaplace.mjs"), P = await import(ROOTURL + "module/areapics.mjs");
const cone = (n, dir, o = {}) => ({ shape: "cone", radius: n, cx: 0, cy: 0, cz: 0, dir, tall: 1, ...o });
const F = { x: 0, y: -1 }, C = { x: 1, y: -1 };   // up the page, as in the book's figures; and on the top right corner
const ks = (x, y, st) => { const o = []; for (let k = -12; k <= 14; k++) if (G.cubeInArea(x, y, k, st, st.set ?? null)) o.push(k); return o; };
const figure = (n, dir) => { const out = []; for (let y = -n; y < 0; y++) { let r = ""; for (let x = dir.x ? 1 : -n; x <= n; x++) { const k = ks(x, y, cone(n, dir)); r += k.length ? Math.max(...k) : "."; } if (/\d/.test(r)) out.push(r); } return out.join(" / "); };
console.log("--- the figures' numbers");
for (const n of [2, 3, 4, 5, 6]) console.log(`Cone ${n}: ${figure(n, F)} | corner: ${figure(n, C)}`);
let even = true, gap = true, eight = true;
for (let n = 1; n <= 8; n++) for (const d of [F, C]) for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) {
  const k = ks(x, y, cone(n, d)); if (!k.length) continue;
  even &&= Math.max(...k) === -Math.min(...k); gap &&= k.length === Math.max(...k) - Math.min(...k) + 1;
  eight &&= JSON.stringify(k) === JSON.stringify(ks(-y, x, cone(n, { x: -d.y, y: d.x })));
}
console.log("as far down as up:", even, "| no gap:", gap, "| the same turned:", eight);
console.log("a Large creature's, from its top and its bottom: next to it", ks(0, -1, cone(5, F, { tall: 2 })).join(), "| 3 ahead", ks(0, -3, cone(5, F, { tall: 2 })).join());

console.log("--- over heads, under feet");
const line = { shape: "line", radius: 4, cx: 1, cy: 0, cz: 2, lineHeight: 1, cells: [1, 2, 3, 4].map(j => ({ j, i: 0 })) }; line.set = new Set(line.cells.map(c => `${c.j},${c.i}`));
const areas = { "Cone 5": cone(5, F, { cz: 2 }), "Cone 5 corner": cone(5, C, { cz: 2 }), "Cone 5, Large": cone(5, F, { cz: 2, tall: 2 }), "1 Burst": { shape: "burst", radius: 1, cx: 0, cy: 0, cz: 2 }, "3 Burst": { shape: "burst", radius: 3, cx: 0, cy: 0, cz: 2 },
  "1 Emanation": { shape: "emanation", radius: 1, cx: 0, cy: 0, cz: 2, originSize: 1 }, "2 Emanation, Huge": { shape: "emanation", radius: 2, cx: 0, cy: 0, cz: 2, originSize: 3 }, "Line 4": line };
for (const [name, st] of Object.entries(areas)) {
  const own = G.ownHeight(st); let same = true, right = true, most = [0, 0];
  for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) {
    const flat = G.cellIn2D(x, y, st, st.set ?? null), lv = ks(x, y, st), up = ks(x, y, { ...st, over: 1 }), dn = ks(x, y, { ...st, over: -1 });
    same &&= flat === !!up.length && flat === !!dn.length;
    if (!flat) continue;
    const want = (l, first) => JSON.stringify(l.length ? l : [first]);
    right &&= JSON.stringify(up) === want(lv.filter(k => k > own.hi), own.hi + 1) && JSON.stringify(dn) === want(lv.filter(k => k < own.lo), own.lo - 1);
    most = [Math.max(most[0], up.length), Math.max(most[1], dn.length)];
  }
  console.log(`${name}: own height ${own.lo}${own.hi > own.lo ? `-${own.hi}` : ""} | the same squares ${same} | what it reaches there, at least 1: ${right} | at most ${most[0]} up, ${most[1]} down`);
}
const at = (z, size, st, x = 0, y = -3) => AP.heightVerdict({ x, y: y - size + 1, z, size }, st), g = o => cone(5, F, o);
console.log("on the ground, over heads: Dave", at(0, 1, g({ over: 1 }), 0, -2), "| the Ogre", at(0, 2, g({ over: 1 })), "| level: Dave", at(0, 1, g(), 0, -2), "| a flyer at 6", at(6, 1, g({ over: 1 })));
console.log("flying 3 up: over", at(3, 1, g({ cz: 3, over: 1 }), 0, -2), at(5, 1, g({ cz: 3, over: 1 })), at(0, 2, g({ cz: 3, over: 1 })), "| under", at(3, 1, g({ cz: 3, over: -1 }), 0, -2), at(5, 1, g({ cz: 3, over: -1 })), at(0, 2, g({ cz: 3, over: -1 })));
console.log("a Line at 2, over heads:", [2, 3, 4].map(z => at(z, 1, { ...line, over: 1 }, 2, 0)).join(), "| under feet:", [0, 1, 2].map(z => at(z, 1, { ...line, over: -1 }, 2, 0)).join());
console.log("its squares on the ground:", AP.cellsAtLevel({ ...line, over: -1 }, line.cells, 1).length, AP.cellsAtLevel({ ...line, over: -1 }, line.cells, 2).length, "| a level Line, at any height:", AP.cellsAtLevel(line, line.cells, 0).length);
console.log("the words:", [0, 1, -1].map(P.overName).join(", "));
