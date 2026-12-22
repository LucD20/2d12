// Measures every icon and writes check.json: its drawn box and centre of mass on the 24 grid (same idea as icon-sheets/fit.mjs), how much of the
// tile it inks, and how far each pair of one set is from each other at 14 px in one ink (0 = the same picture, 1 = nothing shared).
//   node check.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
import { SETS, TODAY, POOL, TYPES, faBoxes } from "./sets.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const br = await chromium.launch(), pg = await br.newPage();
const fa = await faBoxes(pg);
const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="#000" color="#000">${body}</svg>`;
const list = [];
for (const s of SETS) TYPES.forEach(([k], i) => list.push({ id: `${s.key}${i + 1}`, set: s.key, k, svg: svg(s.viewBox, s.icons[k]) }));
TYPES.forEach(([k], i) => list.push({ id: `T${i + 1}`, set: "T", k, svg: svg(fa[k], TODAY.glyphs[k].body) }));
for (const k of ["heart", "brain"]) list.push({ id: k, set: "P", k, svg: svg(fa[k], POOL[k].body) });
await pg.setContent("<canvas id=c></canvas>");
const m = await pg.evaluate(async list => {
  const draw = async (src, n) => { const im = new Image(); im.src = "data:image/svg+xml;base64," + btoa(src); await im.decode(); const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); x.drawImage(im, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; return Array.from({ length: n * n }, (_, i) => d[i * 4 + 3] / 255); };
  const out = {};
  for (const i of list) {
    const N = 96, a = await draw(i.svg, N), u = 24 / N; let x0 = N, x1 = -1, y0 = N, y1 = -1, sx = 0, sy = 0, s = 0;
    a.forEach((v, j) => { if (v > 0.5) { const x = j % N, y = (j / N) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const x = j % N, y = (j / N) | 0; sx += v * (x + 0.5); sy += v * (y + 0.5); s += v; });
    out[i.id] = { box: [x0 * u, y0 * u, (x1 + 1) * u, (y1 + 1) * u].map(v => +v.toFixed(1)), mass: [sx / s * u - 12, sy / s * u - 12].map(v => +v.toFixed(1)), ink: +(s / N / N).toFixed(3), px: await draw(i.svg, 14) };
  }
  return out;
}, list);
await br.close();
const dist = (a, b) => { let d = 0, t = 0; for (let i = 0; i < a.length; i++) { d += Math.abs(a[i] - b[i]); t += Math.max(a[i], b[i]); } return d / t; };
const res = { icons: {}, pairs: {}, pool: {} }; let flags = 0;
for (const i of list) { const r = m[i.id], [x0, y0, x1, y1] = r.box, bad = [];
  if (i.set !== "T" && i.set !== "P") { if (Math.min(x0, y0, 24 - x1, 24 - y1) < 0.7) bad.push("touches the edge"); if (Math.abs(x0 - (24 - x1)) > 1.6) bad.push(`side margins ${x0} / ${(24 - x1).toFixed(1)}`); if (Math.abs(y0 - (24 - y1)) > 1.6) bad.push(`top and bottom margins ${y0} / ${(24 - y1).toFixed(1)}`); if (Math.max(x1 - x0, y1 - y0) < 19) bad.push(`small: ${(x1 - x0).toFixed(1)} x ${(y1 - y0).toFixed(1)}`); if (Math.hypot(...r.mass) > 2.6) bad.push(`mass ${r.mass} off centre`); }
  res.icons[i.id] = { box: r.box, mass: r.mass, ink: r.ink, bad }; if (bad.length) { flags++; console.log(i.id.padEnd(4), i.k, bad.join("; ")); } }
for (const key of ["T", ...SETS.map(s => s.key)]) { const L = list.filter(i => i.set === key), all = [];
  for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) all.push([L[a].id, L[b].id, +dist(m[L[a].id].px, m[L[b].id].px).toFixed(2)]);
  all.sort((x, y) => x[2] - y[2]); res.pairs[key] = all.slice(0, 4);
  res.pool[key] = L.flatMap(i => ["heart", "brain"].map(p => [i.id, p, +dist(m[i.id].px, m[p].px).toFixed(2)])).sort((x, y) => x[2] - y[2]).slice(0, 2);
  const inks = L.map(i => m[i.id].ink); res.icons[key + "-ink"] = [Math.min(...inks), Math.max(...inks)];
  console.log(key, "closest pairs:", all.slice(0, 4).map(p => `${p[0]}/${p[1]} ${p[2]}`).join(", "), "| nearest a pool icon:", res.pool[key].map(p => `${p[0]}/${p[1]} ${p[2]}`).join(", "), "| ink", inks.map(v => Math.round(v * 100)).join(" ")); }
fs.writeFileSync(new URL("./check.json", import.meta.url), JSON.stringify(res, null, 0).replace(/\},"/g, '},\n"'));
console.log(flags, "icons flagged");
