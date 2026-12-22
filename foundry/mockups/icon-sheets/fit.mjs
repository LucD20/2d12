// Mockup only (icon-sheets): measures each subject alone and writes fit.json, the move that centres it. `node fit.mjs` rewrites it; `--check` only reports.
// A subject that leaves the tile on purpose (LEAVES) is not moved: each of its sides must run off the tile or keep the margin.
import fs from "node:fs";
import { createRequire } from "node:module";
import { all, measure, fitted, FIT } from "./lib.mjs";
export const LEAVES = JSON.parse(fs.readFileSync(new URL("./leaves.json", import.meta.url), "utf8"));
export const MARGIN = 2.5;
// Subjects whose box is centred but whose weight is not: the reason is the subject itself.
export const HEAVY = JSON.parse(fs.readFileSync(new URL("./heavy.json", import.meta.url), "utf8"));
/** What the checks read: for each icon, its measured box, the mass offset, and what is wrong (an empty list when it passes). */
export async function report(pg) {
  const list = all(), m = await measure(pg, list.map(i => [i.id, fitted(i.name, i.art)[2]]));
  return list.map(i => {
    const b = m[i.id], mg = { L: b.x0, R: 32 - b.x1, T: b.y0, B: 32 - b.y1 }, off = [b.cx - 16, b.cy - 16], bad = [];
    if (i.name in LEAVES) { const vis = { L: b.vx0, R: 32 - b.vx1, T: b.vy0, B: 32 - b.vy1 }, mid = v => v > -0.9 && v < 2;   // a side fails when it stops near the frame both beside the tile and past its corners
      for (const [k, v] of Object.entries(vis)) if (mid(v) && mid(mg[k])) bad.push(`${k} stops ${v.toFixed(1)} from the edge`); }
    else {
      for (const [k, v] of Object.entries(mg)) if (v < 2) bad.push(`${k} margin ${v.toFixed(1)}`);
      if (Math.abs(mg.L - mg.R) > 2.05) bad.push(`margins L ${mg.L.toFixed(1)} R ${mg.R.toFixed(1)}`);
      if (Math.abs(mg.T - mg.B) > 2.05) bad.push(`margins T ${mg.T.toFixed(1)} B ${mg.B.toFixed(1)}`);
      if (Math.hypot(...off) > 2.5 && !(i.name in HEAVY)) bad.push(`mass ${off.map(v => v.toFixed(1))} off center`);
    }
    return { ...i, box: b, mg, off, bad, leaves: i.name in LEAVES, heavy: !(i.name in LEAVES) && Math.hypot(...off) > 2.5 };
  });
}
if (process.argv[1].endsWith("fit.mjs")) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const br = await chromium.launch(), pg = await br.newPage();
  if (!process.argv.includes("--check")) {
    const list = all(), m = await measure(pg, list.map(i => [i.id, i.art[2]])), out = {}, cl = (v, a) => Math.max(-a, Math.min(a, v));
    for (const i of list) {
      if (i.name in LEAVES) continue;
      const b = m[i.id], w = b.x1 - b.x0, h = b.y1 - b.y0, top = 32 - 2 * MARGIN;
      let s = Math.min(top / w, top / h); s = Math.max(0.6, Math.min(1.12, s)); if (s > 0.97 && s < 1.03) s = 1;
      const bx = (b.x0 + b.x1) / 2, by = (b.y0 + b.y1) / 2;
      // centre the box, then lean up to three quarters of a unit toward the centre of mass (the margins then differ by 1.5 at most)
      const nx = cl(-(b.cx - bx) * s, Math.max(0, Math.min(0.75, (32 - w * s) / 2 - MARGIN + 0.2))), ny = cl(-(b.cy - by) * s, Math.max(0, Math.min(0.75, (32 - h * s) / 2 - MARGIN + 0.2)));
      const dx = 16 - bx * s + nx, dy = 16 - by * s + ny;
      if (s !== 1 || Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) out[i.name] = [+dx.toFixed(2), +dy.toFixed(2), +s.toFixed(3)];
    }
    fs.writeFileSync(new URL("./fit.json", import.meta.url), JSON.stringify(out, null, 0).replace(/\],/g, "],\n"));
    console.log("fit.json:", Object.keys(out).length, "subjects moved");
  } else {
    const r = await report(pg);
    for (const i of r) if (i.bad.length) console.log(i.id.padStart(4), i.name.padEnd(28), i.leaves ? "leaves" : "inside", i.bad.join("; "));
    console.log(r.filter(i => i.bad.length).length, "to fix of", r.length, "; leaving the tile on purpose:", r.filter(i => i.leaves).length);
  }
  await br.close();
}
