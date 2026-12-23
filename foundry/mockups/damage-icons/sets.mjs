// Mockup only (damage-icons): the five directions and today's set as one list, and the <symbol> sprite the page draws from.
import A from "./set-a.mjs"; import B from "./set-b.mjs"; import C from "./set-c.mjs"; import D from "./set-d.mjs"; import E from "./set-e.mjs";
import TODAY, { POOL } from "./today.mjs";
import { TYPES } from "./lib.mjs";
export const SETS = [A, B, C, D, E];
export { TODAY, POOL, TYPES };
export const symbolId = (set, k) => `i-${set}-${k}`;
/** One hidden <svg> with every icon as a <symbol>; `fa` gives today's glyphs their measured boxes ({ key: viewBox }). */
export const sprite = (fa = {}) => {
  const out = [];
  for (const s of SETS) for (const [k] of TYPES) out.push(`<symbol id="${symbolId(s.key, k)}" viewBox="${s.viewBox}">${s.icons[k]}</symbol>`);
  for (const [k] of TYPES) out.push(`<symbol id="${symbolId("T", k)}" viewBox="${fa[k] ?? TODAY.glyphs[k].viewBox}">${TODAY.glyphs[k].body}</symbol>`);
  for (const k of ["heart", "brain"]) out.push(`<symbol id="i-${k}" viewBox="${fa[k] ?? POOL[k].viewBox}">${POOL[k].body}</symbol>`);
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" fill="currentColor">${out.join("")}</svg>`;
};
export const use = (set, k, cls = "di") => `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#${symbolId(set, k)}"/></svg>`;
/** Font Awesome's glyphs sit in a 512 em square; this finds each drawn box and returns a 512 square around its centre (what an <i> of 1em shows). */
export async function faBoxes(pg) {
  const g = { ...TODAY.glyphs, ...POOL };
  await pg.setContent(`<svg id="s" width="600" height="600" viewBox="-100 -100 800 800">${Object.entries(g).map(([k, v]) => `<g id="g-${k}">${v.body}</g>`).join("")}</svg>`);
  return pg.evaluate(keys => Object.fromEntries(keys.map(k => { const b = document.getElementById("g-" + k).getBBox(), s = 560; return [k, `${(b.x + b.width / 2 - s / 2).toFixed(1)} ${(b.y + b.height / 2 - s / 2).toFixed(1)} ${s} ${s}`]; })), Object.keys(g));
}
