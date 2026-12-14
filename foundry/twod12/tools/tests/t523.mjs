// Run with: node tools/tests/run.mjs (or node tools/tests/t523.mjs)
// v0.0.773 (merged from pack-log-reader, its v0.0.757) (Lucas, 2026-12-14: the log reader, step 1 of the new SIM): the Encounter Log keeps the fight's map (mapexport.mjs) in its archive
// and its JSON, in the SIM's text format ("#" wall or solid Tile, "~" Difficult Terrain, "." open), so book/ruler/sim/logreader.mjs can read it.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), debounce: f => f, setProperty() {} } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {};
globalThis.game = { settings: { get: () => false }, user: { id: "u", isGM: true, targets: new Set() }, users: [], combat: null, items: [], packs: new Map(), actors: [], system: { version: "0.0.757" } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const bad = [];
const check = (label, ok) => { console.log(`${label}:`, ok); if (!ok) bad.push(label); };

console.log("--- map text: walls through a square, walls on a grid line, solid Tiles, Difficult Terrain (mapexport.mjs mapText)");
const X = await import(ROOTURL + "module/mapexport.mjs");
const m = X.mapText({ cols: 5, rows: 3, walls: [[2.5, 0, 2.5, 2]], solid: new Set(["0,2"]), difficult: new Set(["4,0", "4,1", "2,0"]) });
console.log(m.grid.join("\n"));
check("a border of # around 5 x 3 squares", m.grid.length === 5 && m.grid.every(l => l.length === 7) && m.grid[0] === "#######");
check("a wall through the middle of column 2 fills rows 0 and 1, not row 2", m.grid[1][3] === "#" && m.grid[2][3] === "#" && m.grid[3][3] === ".");
check("a wall wins over Difficult Terrain in the same square", m.grid[1][3] === "#");
check("a solid Tile is #", m.grid[3][1] === "#");
check("Difficult Terrain is ~", m.grid[1][5] === "~" && m.grid[2][5] === "~");
const edge = X.mapText({ cols: 3, rows: 2, walls: [[1, 0, 1, 2]] });
check("a wall on a grid line fills no square and stays in walls", edge.grid.slice(1, -1).every(l => l === "#...#") && edge.walls.length === 1);
check("the SIM's file: a title line, then the grid", X.mapFile(m, "Test").split("\n")[0] === "; Test" && X.mapFile(m).split("\n").length === 7);
check("no squares: no file", X.mapText({ cols: 0, rows: 0 }).grid.length === 0 && X.mapFile(null) === "");
check("segDist: a point on the segment is 0, beside its end is the distance to the end", X.segDist(1, 1, 0, 1, 2, 1) === 0 && X.segDist(3, 1, 0, 1, 2, 1) === 1);

console.log("--- the JSON carries the map only when there is one (enclog.mjs exportJson)");
const E = await import(ROOTURL + "module/enclog.mjs");
const log = [{ id: "a", r: 1, t: 0, k: "pos", who: { id: "x", name: "X" }, d: { list: [{ who: { id: "t1", name: "Kaela" }, sq: "B2" }] } }];
const withMap = JSON.parse(E.exportJson(log, [], { title: "T", map: m }));
const noMap = JSON.parse(E.exportJson(log, [], { title: "T" }));
check("with a map: map.grid as the text rows", Array.isArray(withMap.map?.grid) && withMap.map.grid[1] === m.grid[1]);
check("without one: no map key", !("map" in noMap));
check("an empty map is left out", !("map" in JSON.parse(E.exportJson(log, [], { map: X.mapText({}) }))));

console.log("--- wired: the archive, the copied JSON and the preview carry it");
const el = src("module/enclog.mjs");
check("the archive reads the map when the fight ends, and keeps an earlier one", /const mapP = combatMap\(combat\)/.test(el) && /\(await mapP\) \?\? existing\?\.map/.test(el));
check("Copy JSON passes the archive's map or the live one", /map: isArch \? \(combatOrArchive\.map \?\? null\) : await combatMap\(combatOrArchive\)/.test(el));
check("the preview passes it too", /map: src\.archive\?\.map \?\? \(src\.isLive \? await combatMap\(src\.combat\) : null\)/.test(el));
check("only the fight's own scene, when it is on the canvas", /if \(!sc \|\| globalThis\.canvas\?\.scene\?\.id !== sc\.id\) return null;/.test(el));
const mx = src("module/mapexport.mjs");
check("square grids only; walls that block movement; Foundry's movement-cost regions and the system's Difficult Terrain Zones", /isGridless/.test(mx) && /movementWall\(d\)/.test(mx) && /"difficultTerrain", "modifyMovementCost"/.test(mx) && /rowsOf\(a, "difficultTerrain"\)/.test(mx));

console.log(bad.length ? `FAILED: ${bad.join(" | ")}` : "all pass");
