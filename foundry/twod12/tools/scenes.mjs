// v0.0.836 (2026-12-18; Lucas: "Lets prepare the next playtests [...] lets create new NPCs and playtest maps"): the Playtest Scenes compendium, built from
// tools/scenes/layouts.json (one character a square; its legend there). The picture (art/scenes/<slug>.webp) is drawn from the same file by
// tools/scenes/draw-scenes.py, so the walls, the terrain and the picture agree. Foundry V14 keeps a scene's picture on a Level (Scene.levels), not on
// the Scene. What each character gives:
//   # t A     solid: walls on every side it shares with a square that isn't solid (they block movement, sight, light and sound)
//   O         a pillar, grave or standing stone: four walls in a small diamond inside its square (v0.0.860; wallSegments)
//   ~ w       Difficult Terrain: one Region with Foundry's own modifyMovementCost behavior (move.mjs dtRegions reads it), drawn on the picture
//   r         Difficult Terrain (above) and [OT: Obscured]: a Region carrying this system's Zone (areafx.mjs areasNow reads flags.twod12.zone)
//   f         [HT: Entering, Turn], [V] 1d8! Fi: a Region carrying a Zone with a hazardousTerrain row (as an ad hoc [HT] area)
//   X         a Deadly Hazard (Chapter 3): a named Region with no behavior; what it does (a Minor enemy dies, anyone else is Imperiled) is the GM's
//   P, 1-9    start squares, drawn on the picture; who stands on each digit is the scene's flags.twod12.playtest.starts (and the book's kit)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { idOf } from "./ids.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const LAYOUTS = JSON.parse(fs.readFileSync(path.join(here, "scenes", "layouts.json"), "utf8"));
const S = 100, SOLID = new Set(["#", "O", "t", "A"]), EDGED = new Set(["#", "t", "A"]), PILLAR_R = 36, DIFFICULT = new Set(["~", "w", "r"]);
const MOVE = 20, SENSE = 20;   // CONST.WALL_MOVEMENT_TYPES.NORMAL, CONST.WALL_SENSE_TYPES.NORMAL

/** Pure: the cells of a grid holding one of the characters, as { i, j }. */
export const cellsOf = (grid, chars) => grid.flatMap((row, i) => [...row].map((ch, j) => (chars.has(ch) ? { i, j } : null)).filter(Boolean));

/** Pure: the wall segments around the solid squares, joined where they run on in a straight line: [[x1, y1, x2, y2], ...].
 * v0.0.860 (Lucas, 2026-12-18: "Pillars can simply use 4 walls in a small diamond shape"): a pillar (O) is four walls in a diamond inside its square,
 * its points 36 px from the centre (the drawn stone's size), not its square's edges: Chapter 3's Corners, "a small object in the middle of a square
 * doesn't reach the corner", so the diagonals past it stay open; the square itself still can't be entered. Walls, trees and the altar keep their edges. */
export function wallSegments(grid) {
  const H = grid.length, W = grid[0].length, solid = (i, j) => i >= 0 && j >= 0 && i < H && j < W && EDGED.has(grid[i][j]);
  const h = new Map(), v = new Map();   // edge rows / columns -> sorted unit edges
  const push = (m, k, a) => { if (!m.has(k)) m.set(k, []); m.get(k).push(a); };
  for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
    if (!solid(i, j)) continue;
    if (i > 0 && !solid(i - 1, j)) push(h, i, j);          // top edge (the map's own border needs no wall)
    if (i < H - 1 && !solid(i + 1, j)) push(h, i + 1, j);   // bottom edge
    if (j > 0 && !solid(i, j - 1)) push(v, j, i);           // left edge
    if (j < W - 1 && !solid(i, j + 1)) push(v, j + 1, i);   // right edge
  }
  const out = [];
  const runs = (m, make) => { for (const [k, list] of m) { const xs = [...new Set(list)].sort((a, b) => a - b); let a = xs[0], b = xs[0]; for (const x of xs.slice(1)) { if (x === b + 1) { b = x; continue; } out.push(make(k, a, b)); a = b = x; } out.push(make(k, a, b)); } };
  runs(h, (i, a, b) => [a * S, i * S, (b + 1) * S, i * S]);
  runs(v, (j, a, b) => [j * S, a * S, j * S, (b + 1) * S]);
  for (const { i, j } of cellsOf(grid, new Set(["O"]))) {
    const cx = (j + 0.5) * S, cy = (i + 0.5) * S, r = PILLAR_R, n = [cx, cy - r], e = [cx + r, cy], s = [cx, cy + r], w = [cx - r, cy];
    out.push([...n, ...e], [...e, ...s], [...s, ...w], [...w, ...n]);
  }
  return out;
}

/** Pure: a Region's shapes for cells: one rectangle a run of squares in a row (as regionshape.mjs does when the cells aren't one outline). */
export function rectShapes(cells) {
  const rows = new Map(), out = [];
  for (const c of cells) { if (!rows.has(c.i)) rows.set(c.i, []); rows.get(c.i).push(c.j); }
  for (const [i, js] of [...rows].sort((a, b) => a[0] - b[0])) {
    js.sort((a, b) => a - b); let a = js[0], b = js[0];
    const flush = () => out.push({ type: "rectangle", x: a * S, y: i * S, width: (b - a + 1) * S, height: S, rotation: 0, hole: false });
    for (const x of js.slice(1)) { if (x === b + 1) { b = x; continue; } flush(); a = b = x; }
    flush();
  }
  return out;
}

const zoneFlag = (name, cells, inside) => ({ twod12: { zone: { name, adHoc: true, cells: cells.map(c => `${c.i},${c.j}`), originUuid: "", originDisposition: 0, cause: { originUuid: "", actionName: name, ap: null, traits: [] }, inside } } });

/** The Scene documents of the Playtest Scenes compendium (with their _key for the Foundry CLI). */
export function sceneDocs(stats) {
  return LAYOUTS.scenes.map((sc, n) => {
    const _id = idOf("Scene", sc.slug), g = sc.grid, H = g.length, W = g[0].length, lv = idOf("Level", `${sc.slug}:ground`);
    const sub = (coll, key) => ({ _id: idOf(coll, `${sc.slug}:${key}`), _key: `!scenes.${coll.toLowerCase()}s!${_id}.${idOf(coll, `${sc.slug}:${key}`)}` });
    const walls = wallSegments(g).map((c, k) => ({ ...sub("Wall", k), c, move: MOVE, sight: SENSE, light: SENSE, sound: SENSE, dir: 0, door: 0, ds: 0, levels: [lv], flags: {} }));
    const lights = (sc.lights ?? []).map((l, k) => ({ ...sub("Light", k), _key: `!scenes.lights!${_id}.${idOf("Light", `${sc.slug}:${k}`)}`, x: (l.j + 0.5) * S, y: (l.i + 0.5) * S, elevation: 0, rotation: 0, walls: true, vision: false, hidden: false, locked: false, levels: [lv], flags: {},
      config: { bright: l.bright, dim: l.dim, color: l.color, alpha: 0.4, animation: { type: l.animation ?? "torch", speed: 3, intensity: 4, reverse: false } } }));
    const regions = [];
    const region = (key, name, color, cells, behaviors = [], flags = {}) => {
      if (!cells.length) return;
      const r = sub("Region", key); r._key = `!scenes.regions!${_id}.${r._id}`;
      regions.push({ ...r, name, color, shapes: rectShapes(cells), visibility: 0, levels: [lv], locked: false, flags,
        behaviors: behaviors.map((b, k) => { const bid = idOf("RegionBehavior", `${sc.slug}:${key}:${k}`); return { _id: bid, _key: `!scenes.regions.behaviors!${_id}.${r._id}.${bid}`, disabled: false, flags: {}, _stats: stats, ...b }; }) });
    };
    region("difficult", "Difficult Terrain", "#8a7a5a", cellsOf(g, DIFFICULT), [{ type: "modifyMovementCost", name: "Difficult Terrain", system: { difficulties: { walk: 2 } } }]);
    region("reeds", "Reeds [OT: Obscured]", "#7c8a3a", cellsOf(g, new Set(["r"])), [], zoneFlag("Reeds", cellsOf(g, new Set(["r"])), [{ row: "obscuringTerrain", affects: "everyone", alsoOrigin: true, level: "obscured", directions: ["in", "out", "through"] }]));
    region("pyre", "The pyre [HT: Entering, Turn]", "#e8582a", cellsOf(g, new Set(["f"])), [], zoneFlag("The pyre", cellsOf(g, new Set(["f"])), [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["entering", "turn"], damage: [{ dice: "1d8!", pool: "B", subtype: "Fi" }], note: "" }]));
    region("chasm", "Deadly Hazard: the ravine", "#202020", cellsOf(g, new Set(["X"])));
    return {
      _id, _key: `!scenes!${_id}`, name: sc.name, active: false, navigation: false, navName: "", sort: (n + 1) * 100000, folder: null, ownership: { default: 0 },
      width: W * S, height: H * S, padding: 0, shiftX: 0, shiftY: 0, initial: { x: (W * S) / 2, y: (H * S) / 2, scale: 0.5 }, initialLevel: lv,
      grid: { type: 1, size: S, style: "solidLines", thickness: 1, color: "#000000", alpha: 0.25, distance: 1, units: "sq" },
      tokenVision: true, fog: { exploration: false },
      environment: { darknessLevel: sc.darkness ?? 0, globalLight: { enabled: !(sc.darkness > 0.5) } },
      levels: [{ _id: lv, _key: `!scenes.levels!${_id}.${lv}`, name: "Ground", sort: 0, flags: {}, _stats: stats, background: { src: `systems/twod12/art/scenes/${sc.slug}.webp` } }],
      walls, lights, regions, drawings: [], tokens: [], notes: [], sounds: [], tiles: [],
      flags: { twod12: { playtest: { fight: sc.fight, starts: sc.starts, kit: "book/playtests/playtest-kit-ash-cult.md" } } }, _stats: stats
    };
  });
}
