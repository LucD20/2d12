// v0.0.836 (2026-12-18, the second playtest set): the Playtest Scenes compendium (tools/scenes.mjs, tools/scenes/layouts.json) and the Ash Cult's
// creatures. Checks: every map is 24 x 16; its picture is in art/scenes; a lone pillar gets 4 walls and walls never sit on the map's border; every
// digit on a map has its creature in the starts list (and the reverse); the terrain Regions cover exactly their squares; the creatures' cards exist.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const { LAYOUTS, sceneDocs, wallSegments, rectShapes, cellsOf } = await import("../scenes.mjs");

// pure pieces
assert.deepEqual(wallSegments(["...", ".O.", "..."]), [[150, 114, 186, 150], [186, 150, 150, 186], [150, 186, 114, 150], [114, 150, 150, 114]], "a lone pillar (v0.0.860): 4 walls in a diamond inside its square");
assert.ok(wallSegments(["...", ".O.", "..."]).flat().every(v => v % 100 !== 0), "the pillar's walls reach no square's edge or corner (Chapter 3, Corners)");
assert.equal(wallSegments(["#O."]).length, 5, "a pillar against a wall: the wall keeps its face (1) and the pillar its diamond (4)");
assert.deepEqual(wallSegments(["....", ".##.", "...."]).sort(), [[100, 100, 300, 100], [100, 200, 300, 200], [100, 100, 100, 200], [300, 100, 300, 200]].sort(), "a 2-square wall: joined edges");
assert.equal(wallSegments(["#..", "...", "..."]).length, 2, "the map's border gets no wall");
assert.deepEqual(rectShapes([{ i: 0, j: 0 }, { i: 0, j: 1 }, { i: 0, j: 3 }]).map(s => [s.x, s.width]), [[0, 200], [300, 100]], "runs of squares");

const docs = sceneDocs({});
for (const [k, sc] of LAYOUTS.scenes.entries()) {
  const d = docs[k], g = sc.grid;
  assert.equal(g.length, 16); assert.ok(g.every(r => r.length === 24), `${sc.slug}: 24 wide`);
  assert.ok(fs.existsSync(path.join(root, "art", "scenes", `${sc.slug}.webp`)), `${sc.slug}: its picture`);
  assert.equal(d.levels[0].background.src, `systems/twod12/art/scenes/${sc.slug}.webp`);
  assert.equal(d.initialLevel, d.levels[0]._id);
  const digits = new Set(g.join("").replace(/[^1-9]/g, ""));
  assert.deepEqual([...digits].sort(), Object.keys(sc.starts).sort(), `${sc.slug}: every digit has its creature`);
  assert.ok(!d.walls.some(({ c: [x1, y1, x2, y2] }) => (x1 === x2 && (x1 === 0 || x1 === 2400)) || (y1 === y2 && (y1 === 0 || y1 === 1600))), `${sc.slug}: no wall on the border`);
  const area = r => r.shapes.reduce((a, s) => a + s.width * s.height, 0) / 10000;
  const dt = d.regions.find(r => r.name === "Difficult Terrain");
  assert.equal(area(dt), cellsOf(g, new Set(["~", "w", "r"])).length, `${sc.slug}: Difficult Terrain covers its squares`);
  assert.deepEqual(dt.behaviors.map(b => [b.type, b.system.difficulties.walk]), [["modifyMovementCost", 2]]);
  for (const r of d.regions) assert.ok(r._key.startsWith(`!scenes.regions!${d._id}.`) && r.behaviors.every(b => b._key.startsWith(`!scenes.regions.behaviors!${d._id}.${r._id}.`)), "the CLI keys");
  console.log(`${sc.name}: ${sc.fight}; walls ${d.walls.length}; lights ${d.lights.length}; Darkness ${d.environment.darknessLevel}; regions: ${d.regions.map(r => `${r.name} (${area(r)})`).join(", ")}; starts: ${Object.entries(sc.starts).map(([n, c]) => `${n} ${c}`).join(", ")}`);
}
const pyre = docs.find(d => d.name.includes("Pyre")).regions.find(r => r.flags?.twod12?.zone);
console.log("the pyre's Zone:", JSON.stringify(pyre.flags.twod12.zone.inside[0]), pyre.flags.twod12.zone.cells.length, "cells");

// the creatures: every start names one that is built, with its cards
const cards = JSON.parse(fs.readFileSync(path.join(root, "..", "..", "book", "cards", "stage0", "bestiary.json"), "utf8")).cards;
const names = new Set(LAYOUTS.scenes.flatMap(s => Object.values(s.starts).map(c => c.replace(/\s*\(.*\)$/, ""))));
for (const n of [...names].sort()) {
  const mine = cards.filter(c => c.npc === n);
  assert.ok(mine.filter(c => c.category === "Basic attack").length === 2, `${n}: two Basic attacks`);
  console.log(`${n}: ${mine.map(c => `${c.name} (${c.category})`).join(", ")}`);
}
