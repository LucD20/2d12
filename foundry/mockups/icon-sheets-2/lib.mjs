// Mockup only (icon-sheets-2): the art of the second batch, its fit, and the checks. Nothing here is in the system until Lucas approves the sheets.
import fs from "node:fs";
import { MATS, ART as REF, iconSvg } from "../../twod12/tools/icon-art.mjs";
import { measure } from "../icon-sheets/lib.mjs";
export { REF, MATS, iconSvg, measure };
export const IDS = ["a", "b", "c", "d", "e", "f"];
export const TITLES = { a: "Basic Actions", b: "Combat spells", c: "Out-of-Combat Spells, classes and folk", d: "Weapon Techniques, weapons and armor", e: "The NPCs' cards", f: "Talents and class Features" };
const here = f => new URL(f, import.meta.url);
/** One batch: { GROUPS, ART, LEAVES, HEAVY } of art-<id>.mjs, its names checked against briefs/<id>.json. */
export async function batch(id) {
  const m = await import(here(`./art-${id}.mjs`).href), want = Object.keys(JSON.parse(fs.readFileSync(here(`./briefs/${id}.json`), "utf8"))), listed = m.GROUPS.flatMap(g => g[1]), bad = [];
  for (const n of want) if (!m.ART[n]) bad.push("no art: " + n);
  for (const n of Object.keys(m.ART)) { if (!want.includes(n)) bad.push("not in the brief: " + n); if (listed.filter(x => x === n).length !== 1) bad.push("must be in one group: " + n); }
  return { id, GROUPS: m.GROUPS, ART: m.ART, LEAVES: m.LEAVES ?? [], HEAVY: m.HEAVY ?? [], bad };
}
/** The move that centres a subject (as icon-sheets/fit.mjs does): { name: [dx, dy, scale] } */
export function fitOf(m, leaves) {
  const out = {}, M = 2.5, cl = (v, a) => Math.max(-a, Math.min(a, v));
  for (const [name, b] of Object.entries(m)) {
    if (leaves.includes(name)) continue;
    const w = b.x1 - b.x0, h = b.y1 - b.y0, top = 32 - 2 * M; let s = Math.max(0.6, Math.min(1.12, top / w, top / h)); if (s > 0.97 && s < 1.03) s = 1;
    const bx = (b.x0 + b.x1) / 2, by = (b.y0 + b.y1) / 2;
    const nx = cl(-(b.cx - bx) * s, Math.max(0, Math.min(0.75, (32 - w * s) / 2 - M + 0.2))), ny = cl(-(b.cy - by) * s, Math.max(0, Math.min(0.75, (32 - h * s) / 2 - M + 0.2)));
    const dx = 16 - bx * s + nx, dy = 16 - by * s + ny;
    if (s !== 1 || Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) out[name] = [+dx.toFixed(2), +dy.toFixed(2), +s.toFixed(3)];
  }
  return out;
}
export const applyFit = ([a, b, art], f) => [a, b, f ? `<g transform="translate(${f[0]} ${f[1]}) scale(${f[2]})">${art}</g>` : art];
/** What is wrong with a fitted subject (an empty list when it passes). */
export function faults(name, b, B) {
  const bad = [], g = { L: b.x0, R: 32 - b.x1, T: b.y0, B: 32 - b.y1 }, off = Math.hypot(b.cx - 16, b.cy - 16);
  if (B.LEAVES.includes(name)) { const v = { L: b.vx0, R: 32 - b.vx1, T: b.vy0, B: 32 - b.vy1 }, mid = x => x > -0.9 && x < 2; for (const k in v) if (mid(v[k]) && mid(g[k])) bad.push(`${k} stops ${v[k].toFixed(1)} from the edge`); return bad; }
  for (const k in g) if (g[k] < 2) bad.push(`${k} margin ${g[k].toFixed(1)}`);
  if (Math.abs(g.L - g.R) > 2.05) bad.push(`margins L ${g.L.toFixed(1)} R ${g.R.toFixed(1)}`);
  if (Math.abs(g.T - g.B) > 2.05) bad.push(`margins T ${g.T.toFixed(1)} B ${g.B.toFixed(1)}`);
  if (off > 2.5 && !B.HEAVY.includes(name)) bad.push(`mass ${off.toFixed(1)} off center`);
  if (Math.max(32 - g.L - g.R, 32 - g.T - g.B) < 20) bad.push("small: under 20 of 32");
  return bad;
}
