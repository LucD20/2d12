// foundry/tested-by-code.md, n964-cone-squares (v0.0.964): "A card's Cone: its squares, heights, walls and burning ground".
// Setup: Kaela (level 1), an Orc Warrior, two Goblin Sneaks and an Ogre Chieftain. Blood Bloom's Area is set to Cone 5, Burning Ground's to Cone 3.
// Do: Aim Blood Bloom to her right, then to a corner, then at her own square.  Expect: 1, 3, 5, 7, 3 squares; 5, 4, 4, 3, 1; nothing to place.
// Do: Aim it with a goblin 1 up beside her, another 1 up two squares away, and a wall in front of the orc.  Expect: Above, Hit, No Line of Effect.
// Do: Press R, then use it.  Expect: Over heads takes only what is higher, for 1 Bane; no "In empty air".
// Do: Aim it from her flying 2 up, then with the ogre using it.  Expect: The heights follow her; the ogre's starts at one square.
// Do: Use Burning Ground.  Expect: Its Zone covers the Cone's squares, on the ground only.
import { mapKit, aim, use, check, done } from "./_a-map.mjs";
import { ashKit } from "./_kit-ash.mjs";
const K = await mapKit();
const T = await K.mod("template");
const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), g1 = K.actor("Goblin Sneak"), g2 = K.actor("Goblin Sneak"), ogre = K.actor("Ogre Chieftain");
const bloom = K.own(ka, "Blood Bloom", "action"), burn = K.own(ka, "Burning Ground", "action");
const cone = async (it, size) => { await it.update({ "system.areaCfg": { ...it.system.areaCfg, shape: "cone", size } }); it.system.prepareDerivedData?.(); return it; };
await cone(bloom, 5); await cone(burn, 3);
check('the card\'s Area says "Cone 5" and it has no Distance', bloom.system.area === "Cone 5" && !bloom.system.areaDistance, [bloom.system.area, bloom.system.areaDistance]);
check("the size of each Version (Burning Ground: 3, and 2 with 3 AP)", burn.system.area === "Cone 3 / 2", burn.system.area);
K.place(ka, 5, 10);

// ---- the squares, by how far they are (in front) or by the corner's rows
const rows = (cells, r) => { const n = {}; for (const c of cells) n[r(c)] = (n[r(c)] ?? 0) + 1; return Object.keys(n).map(Number).sort((a, b) => a - b).map(k => n[k]).join(", "); };
const at = (x, y, n = 5) => T.compute("cone", n, { x: x * 100, y: y * 100 }, { user: ka.token.object });
check("aimed to the right: 1, 3, 5, 7, 3 squares", rows(at(9.5, 10.5).cells, c => c.j - 5) === "1, 3, 5, 7, 3", at(9.5, 10.5).cells);
check("on a corner: 5, 4, 4, 3, 1 squares", rows(at(9.5, 14.5).cells, c => c.j - 5) === "5, 4, 4, 3, 1", at(9.5, 14.5).cells);

// ---- aimed with the mouse
const shoot = async (it, who, steps) => {
  aim(who); K.notes.length = 0; const seen = [];
  const p = use(K, who, it, { tier: 2, opts: { rdState: { ap: 2 } }, state: (st, inp) => { seen.roll = inp; } });
  if (!await K.waitPlacing()) throw new Error("no area was asked for");
  for (const f of steps) { const v = await f(); if (v) seen.push(v); }
  const r = await p; return { seen, msgs: r.msgs, targets: K.targets(), roll: seen.roll };
};
const look = () => ({ ...K.bar(), side: K.side(), squares: K.fills().length, rings: K.rings().length });
K.place(g1, 6, 10); K.place(g2, 7, 10); K.place(orc, 8, 11); g1.token.elevation = 1; g2.token.elevation = 1; K.wall(8, 10, 8, 12);
const a = await shoot(bloom, ka, [
  () => { K.mouse(5.5, 10.5); return look(); },                          // her own square
  () => { K.mouse(9.5, 10.5); return look(); },                          // right
  () => { K.key("r"); return look(); },                                  // over heads
  () => { K.key("r"); return look(); }, () => { K.key("r"); return look(); },
  () => { K.clickMap(9.5, 10.5); return null; }]);
check("aimed at her own square: nothing to place", a.seen[0].placeOff && !a.seen[0].warn, a.seen[0]);
check("to the right: 1 hit, 1 above, 1 blocked by the wall", /1 enem.*1 blocked \(No LoE\).*1 above/.test(a.seen[1].text) && !a.seen[1].placeOff, a.seen[1].text);
check("the side view: the Cone on the ground, the near goblin above it, the far one hit", /Cone on the ground/.test(a.seen[1].side) && /Goblin Sneak 1 sq\. up Above/.test(a.seen[1].side) && /Goblin Sneak 1 sq\. up Hit/.test(a.seen[1].side), a.seen[1].side);
check("over heads: both goblins, 1 Bane", /^2 enemies/.test(a.seen[2].text) && /1 Bane/.test(a.seen[2].text), a.seen[2].text);
check("under feet: nobody", !/enem/.test(a.seen[3].text) && /1 Bane/.test(a.seen[3].text), a.seen[3].text);
check('no "In empty air" and no Distance on its bar', !K.map.els.some(e => /lb-air/.test(e.innerHTML ?? "")) && a.seen.every(x => !/within|Too far/.test(`${x.text}`)), a.seen.map(x => x.text));
check("placed level: the goblin it reaches is the only target", a.targets.join() === "Goblin Sneak" && [...game.user.targets][0].id === g2.token.id, a.targets);

// ---- from a flyer, 2 up: the orc's square 3 away is reached 2 down; without the wall
K.map.walls.length = 0; ka.token.elevation = 2; g1.token.elevation = 0; g2.token.elevation = 0;
const b = await shoot(bloom, ka, [() => { K.mouse(9.5, 10.5); return look(); }, () => { K.clickMap(9.5, 10.5); return null; }]);
check("flying 2 up: the orc 3 squares away is hit, the goblins nearer are below", /1 enem.*2 below/.test(b.seen[0].text) && /Cone 2 sq\. up/.test(b.seen[0].side), b.seen[0]);
check("and it targets the orc alone", b.targets.join() === "Orc Warrior", b.targets);
ka.token.elevation = 0;

// ---- a larger creature: one square, any of the side's
K.place(ogre, 20, 20);
const big = (x, y) => T.compute("cone", 3, { x: x * 100, y: y * 100 }, { user: ogre.token.object }), first = c => c.cells.filter(q => q.j === 20 + ogre.token.width).map(q => q.i).join();
check("the ogre's straight Cone starts at one square, the side's nearest to the mouse", first(big(26.5, 20.5)) === "20" && first(big(26.5, 21.5)) === "21", [first(big(26.5, 20.5)), first(big(26.5, 21.5))]);

// ---- it stays on the map
await ashKit();   // a scene that keeps Regions
const region = () => K.scene.regions.contents.at(-1), cellsOf = r => new Set(r?.flags?.twod12?.zone?.cells ?? []);
await shoot(burn, ka, [() => { K.clickMap(9.5, 14.5); return null; }]);
const same = at(9.5, 14.5, 3).cells.map(c => `${c.i},${c.j}`), z = cellsOf(region());
check("Burning Ground: its Zone is on the Cone's squares", z.size === same.length && same.every(k => z.has(k)), [region()?.name, [...z], same]);
ka.token.elevation = 1;
await shoot(burn, ka, [() => { K.clickMap(9.5, 10.5); return null; }]);
const up = [...cellsOf(region())];
check("from 1 up: not the square beside her, which it reaches at her own height only", up.length === at(9.5, 10.5, 3).cells.length - 1 && !up.includes("10,6"), up);
ka.token.elevation = 2; K.notes.length = 0;
await shoot(burn, ka, [() => { K.clickMap(9.5, 10.5); return null; }]);
check("from 2 up a Cone 3 doesn't reach the ground: nothing stays, and it says so", K.notes.some(n => /Cone 3: covers no ground/.test(n.text)), K.notes);
done();
