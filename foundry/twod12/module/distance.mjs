// Distances between creatures, in squares, and a weapon's Range bands. Split out of move.mjs in v0.0.819 (the movement reorganization, step 3;
// foundry/move-audit.md): they measure for Ranges, not for movement. move.mjs exports both names again, so its importers read them as before.
import { tokenCells } from "./template.mjs";
import { verticalSquares, withHeight } from "./light.mjs";

/** Squares between two tokens (the closest squares they occupy; every second diagonal counts 2; elevation counts like a third axis). */
export function squaresBetween(a, b) {
  let best = Infinity;
  for (const p of tokenCells(a)) for (const q of tokenCells(b)) {
    const di = Math.abs(p.i - q.i), dj = Math.abs(p.j - q.j);
    best = Math.min(best, Math.max(di, dj) + Math.floor(Math.min(di, dj) / 2));
  }
  return Number.isFinite(best) ? withHeight(best, verticalSquares(a, b)) : best;
}

/** Range band of a weapon with ranges like "10/20/40": normal, far (1 bane), maximum (2 banes) or out of range. */
export function rangeBand(squares, rangeText) {
  const r = String(rangeText ?? "").split("/").map(Number).filter(n => n > 0);
  if (!r.length || !Number.isFinite(squares)) return null;
  const [n, far = r[0], max = r[r.length - 1]] = r;
  if (squares <= n) return { squares, band: 0, banes: 0, out: false, label: `Range ${squares}` };
  if (squares <= far) return { squares, band: 1, banes: 1, out: false, label: `Far range (${squares} sq)` };
  if (squares <= max) return { squares, band: 2, banes: 2, out: false, label: `Maximum range (${squares} sq)` };
  return { squares, band: 3, banes: 0, out: true, label: `Out of range (${squares} sq)`, max };
}
