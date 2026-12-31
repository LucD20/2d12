// Run with: node tools/tests/run.mjs (or node tools/tests/t564.mjs)
// v0.0.837 (2026-12-18; Lucas: "put these pictures on the compendiums new actors. Durnik, Ragde and Tirza are subject iamges for the token ring"):
// the pictures of Playtest Party 1 and of the second playtest set, read from the written compendium source (packs/_source, tools/build-packs.mjs).
// Checks: a picture under systems/twod12/ is a file that ships; the portrait and the token's picture are the same file; the Dynamic Token Ring
// is on Durnik, Tirza and Ragde only, with the picture as its subject texture (a cut-out with no frame); nobody new is left on a placeholder icon.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = pack => { const dir = path.join(root, "packs", "_source", pack); return fs.readdirSync(dir).filter(f => /\.(pc|npc)\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))); };
const SYS = "systems/twod12/";
const RING = new Set(["Durnik Hearthguard (level 1)", "Tirza (level 1)", "Ragde (level 1)"]);
const NEW = { "Durnik Hearthguard (level 1)": "art/pcs/durnik.webp", "Thaugrim (level 1)": "art/pcs/thaugrim.webp", "Tirza (level 1)": "art/pcs/tirza.webp", "Ragde (level 1)": "art/pcs/ragde.webp",
  "Ash Acolyte": "art/npcs/ash-acolyte.png", "Ash Priest": "art/npcs/ash-priest.png", "Pyre Guard": "art/npcs/pyre-guard.png", "Ash Templar": "art/npcs/ash-templar.png", Wolf: "art/npcs/wolf.png" };

const seen = new Set();
for (const pack of ["pcs", "npcs"]) for (const d of read(pack)) {
  const t = d.prototypeToken;
  assert.equal(t.texture.src, d.img, `${d.name}: the token shows the portrait's file`);
  if (d.img.startsWith(SYS)) assert.ok(fs.statSync(path.join(root, d.img.slice(SYS.length))).size > 1000, `${d.name}: ${d.img} is a file`);
  if (RING.has(d.name.replace("level 2", "level 1"))) {
    assert.deepEqual(t.ring, { enabled: true, subject: { texture: d.img, scale: 1 } }, `${d.name}: the ring, its subject the picture`);
    assert.equal(pack, "pcs");
  } else assert.equal(t.ring, undefined, `${d.name}: no ring (its frame is drawn in the picture)`);
  if (d.name in NEW) { assert.equal(d.img, SYS + NEW[d.name], `${d.name}: its picture`); seen.add(d.name); }
  console.log(`${pack} | ${d.name}: ${d.img}${t.ring ? " | ring subject" : ""}`);
}
assert.deepEqual([...seen].sort(), Object.keys(NEW).sort(), "the nine are in the compendiums");
