// v0.0.699: Damage Dice Split Component Tiles (Direct Counter Slam) and Sheet-Driven Trigger Callouts.
import assert from "node:assert/strict";
import { buildDamageAnim } from "../../module/rollanim.mjs";
import { calloutFromDoc, firstSentence } from "../../module/triggerfx.mjs";

// 1. Damage grouping by (pool, sub) + exact math invariant
const mixed = buildDamageAnim([
  { pool: "B", sub: "Sl", total: 12, dice: [{ faces: [8] }] },
  { pool: "B", sub: "Sl", total: 11, dice: [{ faces: [6, 5], exploded: true }] },
  { pool: "B", sub: "Ho", total: 9,  dice: [{ faces: [5] }, { faces: [4] }] },
  { pool: "M", sub: "Ps", total: 5,  dice: [{ faces: [5] }] }
], { title: "Divine Smite" });

assert.equal(mixed.components.length, 3, "3 split component tiles: Vigor Slashing, Vigor Holy, Resolve Psychic");
const [sl, ho, ps] = mixed.components;
assert.equal(sl.pool, "V");
assert.equal(sl.subName, "Slash");
assert.equal(sl.total, 23);
assert.equal(sl.flat, 4);
assert.equal(sl.dice.length, 2);
assert.equal(sl.dice[1].boom, true);
assert.equal(ho.total, 9);
assert.equal(ho.flat, 0);
assert.equal(ps.pool, "R");
assert.equal(ps.subName, "Psychic");
assert.equal(ps.total, 5);

// 2. Sheet-driven calloutFromDoc (zero hardcoding: pulls name, img, description, compactTitle)
const longPassive = {
  name: "Aura of Unyielding Retribution and Mercy",
  type: "feature",
  img: "icons/svg/aura.svg",
  system: { description: "<p>Whenever an ally within 3 squares takes damage, they gain <b>Guard 2</b>. This lasts until the end of the turn.</p>" }
};
const c1 = calloutFromDoc(longPassive, { actorUuid: "Actor.a1" });
assert.equal(c1.title, "Aura of Unyielding Retribution and Mercy");
assert.equal(c1.compactTitle, true, "long title triggers compact single-line sizing");
assert.equal(c1.kicker, "Passive");
assert.equal(c1.img, "icons/svg/aura.svg");
assert.equal(c1.sub, "Whenever an ally within 3 squares takes damage, they gain Guard 2.");
assert.deepEqual(c1.pingUuids, ["Actor.a1"]);

const rx = {
  name: "Take the Opening",
  type: "action",
  img: "icons/svg/sword.svg",
  system: { description: "<p>Strike an enemy that just became [[Bloodied|Bloodied]].</p>" }
};
const c2 = calloutFromDoc(rx, { kind: "rx", kicker: "Tobin · Reaction", actorUuid: "Actor.tobin", targetUuid: "Actor.orc", tether: ["Actor.tobin", "Actor.orc"] });
assert.equal(c2.compactTitle, false);
assert.equal(c2.kind, "rx");
assert.equal(c2.sub, "Strike an enemy that just became Bloodied.");
assert.deepEqual(c2.tether, ["Actor.tobin", "Actor.orc"]);

assert.equal(firstSentence("<p>First sentence here. Second sentence ignored.</p>"), "First sentence here.");

console.log("damage tiles:", mixed.components.map(c => `${c.pool}:${c.subName}=${c.total}(flat:${c.flat},dice:${c.dice.length})`).join(" | "));
console.log("callout long:", c1.title, "| compact:", c1.compactTitle, "| sub:", c1.sub);
console.log("callout rx:", c2.title, "| kind:", c2.kind, "| tether:", c2.tether.join("->"));
