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
