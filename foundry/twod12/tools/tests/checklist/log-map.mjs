// foundry/to-test.md, log-map (v0.0.773, Rev 2): "The Encounter Log's JSON carries the fight's map". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const ME = await K.mod("mapexport");
// hand-made 6 x 3 scene: a wall through the middle of column 2 (rows 0-2), a solid Tile on 0,2, Difficult Terrain on 1,1, a wall exactly on the line x = 4
const m = ME.mapText({ cols: 6, rows: 3, walls: [[2.5, 0, 2.5, 3], [4, 0, 4, 3]], solid: new Set(["0,2"]), difficult: new Set(["1,1"]) });
const g = m.grid, cell = (c, r) => g[r + 1][c + 1];
check("text rows the scene's size plus a border of # (mapexport.mjs mapText, hand-made scene)", g.length === 5 && g.every(r => r.length === 8) && /^#+$/.test(g[0]) && /^#+$/.test(g[4]), g);
check('"#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere', [0, 1, 2].every(r => cell(2, r) === "#") && cell(0, 2) === "#" && cell(1, 1) === "~" && cell(5, 0) === ".", g);
check("a wall exactly on a grid line: in walls, but no # beside it", [0, 1, 2].every(r => cell(3, r) === "." && cell(4, r) === ".") && m.walls.length === 2, { g, walls: m.walls });
needsEyes("The JSON button in the Encounter Log (live and after the fight) carrying this map, and a gridless scene giving no map with no error.");
done();
