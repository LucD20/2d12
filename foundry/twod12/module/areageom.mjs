// v0.0.931: an area's 3D geometry, pure: moved word for word out of areaheight.mjs (the Area Height Calculator, a Foundry window), so placing an area on
// the map (areaplace.mjs) uses the very same rules without loading a window.
import { withHeight } from "./light.mjs";
import { lineSquares, inLineHeight } from "./linearea.mjs";

const cost2d = (di, dj) => Math.max(Math.abs(di), Math.abs(dj)) + Math.floor(Math.min(Math.abs(di), Math.abs(dj)) / 2);

/** Pure: compute the 2D squares of a Line when shape === "line". */
export function lineCellSet(st) {
  const start = { x: st.cx, y: st.cy };
  const aim = { x: st.aimX ?? (st.cx + st.radius), y: st.aimY ?? st.cy };
  if (aim.x === start.x && aim.y === start.y) aim.x += 1;
  const cells = lineSquares(start, aim, st.radius, st.lineSide ?? "left");
  return new Set(cells.map(c => `${c.x},${c.y}`));
}

/**
 * v0.0.953: a Cone N (Lucas's picture of 2026-11-18, book/research/cones.md): the squares within N of the square it starts at (the book's distance), in
 * one quarter around it: in front (farther forward than to the side) or on a corner (forward and to the side both). dir: { x, y }, each -1, 0 or 1. A
 * square must also be farther away than it is up or down, so from the side a Cone in front has its shape from above. (dx, dy, dz): from the start.
 */
export function inCone(dx, dy, dz, n, dir) {
  const f = dx * dir.x, s = dy * dir.y, ax = Math.abs(dx), ay = Math.abs(dy);
  const quarter = dir.x && dir.y ? f > 0 && s > 0 : dir.x ? f > ay : dir.y ? s > ax : false;
  return quarter && Math.max(ax, ay) > Math.abs(dz) && withHeight(cost2d(dy, dx), Math.abs(dz)) <= n;
}
/**
 * Pure: where a creature's Cone starts and its direction, the nearest of the eight, toward a point (in squares). space: its squares ({ x, y }). A larger
 * creature's starts at its corner square, or in front at the square of that side nearest to the point. null: the point is in its space.
 */
export function coneFrom(space, point) {
  if (!space?.length || space.some(c => c.x === Math.floor(point.x) && c.y === Math.floor(point.y))) return null;
  const xs = space.map(c => c.x), ys = space.map(c => c.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const a = Math.round(Math.atan2(point.y - (y0 + y1 + 1) / 2, point.x - (x0 + x1 + 1) / 2) / (Math.PI / 4)) * Math.PI / 4;
  const dir = { x: Math.round(Math.cos(a)), y: Math.round(Math.sin(a)) }, near = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(v)));
  return { start: { x: dir.x > 0 ? x1 : dir.x < 0 ? x0 : near(point.x, x0, x1), y: dir.y > 0 ? y1 : dir.y < 0 ? y0 : near(point.y, y0, y1) }, dir };
}
/** Pure: a Cone's squares seen from above, at its start's height. */
export function coneSquares(start, dir, n) {
  const out = [];
  for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (inCone(x, y, 0, n, dir)) out.push({ x: start.x + x, y: start.y + y });
  return out;
}

/** Pure: whether grid cube (j, i, k) falls inside the 3D area. */
export function cubeInArea(j, i, k, st, lineSet = null) {
  if (st.shape === "burst") {
    return Math.hypot(j + 0.5 - st.cx, i + 0.5 - st.cy, k + 0.5 - st.cz) <= st.radius + 0.01;
  }
  if (st.shape === "emanation") {
    const osz = Math.max(1, Math.trunc(Number(st.originSize) || 1));
    let best = Infinity;
    for (let di = 0; di < osz; di++) {
      for (let dj = 0; dj < osz; dj++) {
        for (let dk = 0; dk < osz; dk++) {
          const d = withHeight(cost2d(i - (st.cy + di), j - (st.cx + dj)), Math.abs(k - (st.cz + dk)));
          if (d < best) best = d;
        }
      }
    }
    return best <= st.radius;
  }
  if (st.shape === "cone") return inCone(j - st.cx, i - st.cy, k - st.cz, st.radius, st.dir);
  const ls = lineSet ?? lineCellSet(st);
  if (!ls.has(`${j},${i}`)) return false;
  return inLineHeight(st.cz, k, 1, Math.max(1, Number(st.lineHeight) || 1));
}

/** Pure: whether square (j, i) falls inside the 2D top-down footprint (dz = 0). */
export function cellIn2D(j, i, st, lineSet = null) {
  if (st.shape === "burst") {
    return Math.hypot(j + 0.5 - st.cx, i + 0.5 - st.cy) <= st.radius + 0.01;
  }
  if (st.shape === "emanation") {
    const osz = Math.max(1, Math.trunc(Number(st.originSize) || 1));
    let best = Infinity;
    for (let di = 0; di < osz; di++) for (let dj = 0; dj < osz; dj++) {
      const d = cost2d(i - (st.cy + di), j - (st.cx + dj));
      if (d < best) best = d;
    }
    return best <= st.radius;
  }
  if (st.shape === "cone") return inCone(j - st.cx, i - st.cy, 0, st.radius, st.dir);
  return (lineSet ?? lineCellSet(st)).has(`${j},${i}`);
}

/** Pure: evaluate whether a cube creature (x, y, z, size) is hit, missed by height, or horizontally out of area. */
export function evaluateCreature(c, st, lineSet = null) {
  const sz = Math.max(1, Math.round(Number(c.size) || 1));
  const hitZ = [];
  let inFlat = false;
  for (let di = 0; di < sz; di++) {
    for (let dj = 0; dj < sz; dj++) {
      const j = c.x + dj, i = c.y + di;
      if (cellIn2D(j, i, st, lineSet)) inFlat = true;
      for (let dk = 0; dk < sz; dk++) {
        const k = c.z + dk;
        if (cubeInArea(j, i, k, st, lineSet)) hitZ.push(k);
      }
    }
  }
  if (hitZ.length) {
    const lo = Math.min(...hitZ), hi = Math.max(...hitZ);
    return { hit: true, missedByHeight: false, reason: `Hit at +${lo}${hi > lo ? `\u2013+${hi}` : ""}` };
  }
  if (inFlat) {
    const cTop = c.z + sz;
    const blastRef = st.shape === "burst" ? st.cz : st.cz + 0.5;
    return { hit: false, missedByHeight: true, reason: cTop <= blastRef ? "Below blast" : "Above blast" };
  }
  return { hit: false, missedByHeight: false, reason: "Out of area" };
}
