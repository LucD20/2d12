// v0.0.757 (Lucas, 2026-12-14: the log reader, step 1 of the new SIM): the fight's map in the SIM's text format (book/ruler/maps/*.txt), kept
// with the Encounter Log's archive and its JSON export, so a table fight can be read and replayed with its walls. One character a square:
// "#" a wall or a solid Tile that fills the square, "~" Difficult Terrain, "." open ground, with a border of "#" (as the SIM's maps have).
// A wall drawn along a grid line (between two squares) can't be a "#" square: it is kept in `walls` (segments in squares, from the scene's
// top-left corner, then "m" when it stops movement, "s" when it blocks sight, or "ms"; since v0.0.972). Square grids only: a gridless or hex scene exports no map.

/** Pure: distance from point (px, py) to segment (x0, y0)-(x1, y1). */
export function segDist(px, py, x0, y0, x1, y1) {
  const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - x0) * vx + (py - y0) * vy) / len2)) : 0;
  return Math.hypot(x0 + t * vx - px, y0 + t * vy - py);
}
/** A wall fills a square when it passes this close to the square's center (a wall on the square's edge is 0.5 away: not filled). */
export const FILL = 0.45;

/**
 * Pure: the map as text. cols, rows: the scene's size in squares; walls: [[x0, y0, x1, y1, stops]] in squares from the scene's top-left corner (stops: "m", "s" or "ms"; none: "m");
 * solid, difficult: Sets of "c,r" (column, row from 0). Returns { cols, rows, grid: [string], walls }, grid with its border.
 */
export function mapText({ cols, rows, walls = [], solid = new Set(), difficult = new Set() } = {}) {
  cols = Math.max(0, Math.floor(Number(cols) || 0)); rows = Math.max(0, Math.floor(Number(rows) || 0));
  const out = [], stops = walls.filter(w => (w[4] ?? "m").includes("m"));   // a wall that only blocks sight fills no square
  for (let r = 0; r < rows; r++) {
    let line = "";
    for (let c = 0; c < cols; c++) {
      const k = `${c},${r}`, cx = c + 0.5, cy = r + 0.5;
      const wall = solid.has(k) || stops.some(w => segDist(cx, cy, w[0], w[1], w[2], w[3]) < FILL);
      line += wall ? "#" : difficult.has(k) ? "~" : ".";
    }
    out.push(`#${line}#`);
  }
  const edge = "#".repeat(cols + 2);
  const round = n => Math.round(n * 100) / 100;
  return { cols, rows, grid: rows ? [edge, ...out, edge] : [], walls: walls.map(w => w.map(n => (typeof n === "number" ? round(n) : n))) };
}

/** Pure: the SIM's map file (book/ruler/maps/NAME.txt): a title line, then the grid. */
export const mapFile = (map, title = "Exported map") => (map?.grid?.length ? [`; ${title}`, ...map.grid].join("\n") + "\n" : "");

/** True when a wall blocks sight: it does by its settings, and it isn't an open door (corners.mjs movementWall, for sight). */
export const sightWall = d => (d?.sight ?? 1) !== ((globalThis.CONST?.EDGE_SENSE_TYPES ?? globalThis.CONST?.WALL_SENSE_TYPES)?.NONE ?? 0) && !(Number(d?.door) > 0 && d.ds === (globalThis.CONST?.WALL_DOOR_STATES?.OPEN ?? 1));

/* ------------------------------------------------------------------ the canvas (not pure: Foundry only) */
let last = null;
/** The current scene's map ({ cols, rows, grid, walls, scene }), or null (no canvas, gridless or hex). Cached 2 seconds. */
export async function sceneMap(scene = globalThis.canvas?.scene) {
  const cv = globalThis.canvas, dm = cv?.dimensions;
  if (!scene || !dm || cv.scene?.id !== scene.id) return null;
  const sq = globalThis.CONST?.GRID_TYPES?.SQUARE ?? 1;
  if (cv.grid?.isGridless || (cv.grid?.type ?? sq) !== sq) return null;
  if (last && last.id === scene.id && Date.now() - last.at < 2000) return last.map;
  try {
    const size = Number(dm.size) || 100, x0 = Number(dm.sceneX) || 0, y0 = Number(dm.sceneY) || 0;
    const cols = Math.ceil((Number(dm.sceneWidth) || 0) / size), rows = Math.ceil((Number(dm.sceneHeight) || 0) / size);
    if (!cols || !rows || cols * rows > 40000) return null;   // a scene over 200 x 200 squares: too big to keep in the archive
    const { movementWall, solidTile } = await import("./corners.mjs");
    const toSq = (x, y) => [(x - x0) / size, (y - y0) / size];
    const walls = [];
    for (const w of cv.walls?.placeables ?? []) { const d = w.document ?? w, c = d.c; const stops = `${movementWall(d) ? "m" : ""}${sightWall(d) ? "s" : ""}`; if (c?.length === 4 && stops) walls.push([...toSq(c[0], c[1]), ...toSq(c[2], c[3]), stops]); }
    const solid = new Set();
    for (const t of cv.tiles?.placeables ?? []) {
      const d = t.document ?? t; if (!solidTile(d)) continue;
      const [a, b] = toSq(d.x, d.y), [e, f] = toSq(d.x + Math.abs(d.width ?? 0), d.y + Math.abs(d.height ?? 0));
      for (let r = Math.max(0, Math.floor(b)); r < Math.min(rows, Math.ceil(f)); r++) for (let c = Math.max(0, Math.floor(a)); c < Math.min(cols, Math.ceil(e)); c++) solid.add(`${c},${r}`);
    }
    // Difficult Terrain: Foundry's regions with a movement-cost behavior (as move.mjs dtRegions), and this system's Zones and Auras with a Difficult Terrain row
    const difficult = new Set();
    const regs = (cv.regions?.placeables ?? []).filter(r => r.document?.behaviors?.some(x => ["difficultTerrain", "modifyMovementCost"].includes(x.type) && !x.disabled));
    // (an area's row can reach one side only; the map marks the square for everyone, which the reader notes)
    let zones = [], isIn = null;
    try { const A = await import("./areafx.mjs"); isIn = A.isIn; zones = A.areasNow(scene, { fresh: true }).filter(a => A.rowsOf(a, "difficultTerrain").length); } catch (e) { zones = []; }
    const { regionHasPoint } = regs.length ? await import("./light.mjs") : { regionHasPoint: null };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const p = { x: x0 + (c + 0.5) * size, y: y0 + (r + 0.5) * size };
      let hard = !!regionHasPoint && regs.some(g => regionHasPoint(g.document, p, 0));
      if (!hard && zones.length && isIn) { const o = cv.grid.getOffset(p); hard = zones.some(z => isIn(z, [o])); }
      if (hard) difficult.add(`${c},${r}`);
    }
    const map = { ...mapText({ cols, rows, walls, solid, difficult }), scene: scene.name ?? "" };
    last = { id: scene.id, at: Date.now(), map };
    return map;
  } catch (e) { console.warn("twod12 | map export", e); return null; }
}
