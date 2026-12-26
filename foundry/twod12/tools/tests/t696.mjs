// Run with: node tools/tests/run.mjs t696 (build the packs first)
// v0.1.FX (Effects review C16): a row of a Zone or an Aura can ask about its origin ("while its origin is Bloodied"): who placed the Zone, and the
// creature an Aura belongs to (the book, Chapter 3: "its Point of Origin is always the creature it belongs to"). Before, such a row never worked.
import { lab } from "./fxlab.mjs";
const { K, R, RQ, rule, item, put, say, done, names, pause } = await lab();
const [Z, AU, AF, ST] = await Promise.all(["zone", "aura", "areafx", "states"].map(m => K.mod(m)));
const orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), du = K.actor("Durgan (level 1)");
K.place(orc, 1, 0); K.place(gob, 1, 1); K.place(du, 0, 0);
ST.registerStateHooks();
const hurt = async (a, v) => { await a.update({ system: { damage: { bodyLethal: v } } }); await pause(330); };
const has = (a, n) => names(a).includes(n), who = n => [orc, gob, du].filter(a => has(a, n)).map(a => a.name.split(" ")[0]);
const row = (name, when, o = {}) => { const fx = item(name, { rules: [rule("stats", { stat: "speed", amount: -1, countsAs: "increase" })] }); return { row: "givesEffect", affects: "everyone", effect: { uuid: fx.uuid, name }, when, ...o }; };
const whileHurt = ["origin:bloodied"];

console.log("--- 1. the rows that work (pure over the origin's state)");
const rows = [{ row: "difficultTerrain", affects: "everyone", when: whileHurt }, { row: "obscuringTerrain", when: [{ not: "origin:bloodied" }] }, { row: "heals", affects: "everyone", amount: "2" }];
const zone = { name: "Lab", inside: rows, cells: ["0,1", "1,1"], originDisposition: 1, originUuid: du.uuid, cause: { originUuid: du.uuid } };
const kinds = z => R.zoneRows(z).map(r => r.row);
say("its origin is healthy", kinds(zone), ["obscuringTerrain", "heals"]);
await hurt(du, du.system.bdt);
say("its origin is Bloodied", [!!du.system.bloodied, kinds(zone)], [true, ["difficultTerrain", "heals"]]);
say("its origin is gone, or it has none: a row about it is off, its 'not' too", [kinds({ ...zone, originUuid: "Actor.none" }), kinds({ ...zone, originUuid: "" })], [["heals"], ["heals"]]);
const mixed = [{ or: ["target:bloodied", "origin:bloodied"] }];
say("'Bloodied, or its origin is': asked for each creature, with the origin", [RQ.areaTargetFits(mixed, orc, null, du.uuid), RQ.areaTargetFits(mixed, orc, null, gob.uuid)], [true, false]);
say("'but not its origin'", [RQ.areaTargetFits([{ not: "target:is:origin" }], orc, null, du.uuid), RQ.areaTargetFits([{ not: "target:is:origin" }], du, null, du.uuid)], [true, false]);
await hurt(du, 0);

console.log("--- 2. a Zone on the table: two Effects, the first only while its origin is Bloodied");
{
  const z = { name: "Lab", inside: [row("Lab Fury", whileHurt), row("Lab Mist", [])], cells: ["0,1", "1,1"], originDisposition: 1, originUuid: du.uuid, cause: {} };
  const reg = { id: "lab", name: "Lab", flags: { twod12: { zone: z } }, getFlag(s, k) { return this.flags[s]?.[k]; } };
  K.scene.regions.set(reg.id, reg);
  await Z.refreshZones();
  say("Durgan is healthy: Fury, Mist on", [who("Lab Fury"), who("Lab Mist")], [[], ["Orc", "Goblin"]]);
  const mist = orc.effects.find(e => e.name === "Lab Mist").id;
  await hurt(du, du.system.bdt);
  say("he becomes Bloodied, with no movement", [who("Lab Fury"), who("Lab Mist")], [["Orc", "Goblin"], ["Orc", "Goblin"]]);
  await hurt(du, 0);
  say("he is healed: Fury ends for all, and only Fury", [who("Lab Fury"), who("Lab Mist")], [[], ["Orc", "Goblin"]]);
  say("Mist was never taken away and given again", orc.effects.find(e => e.name === "Lab Mist").id === mist, true);
  K.scene.regions.delete(reg.id); await Z.refreshZones();
}

console.log("--- 3. an Aura: its origin is the creature it belongs to, whoever gave the Effect");
{
  const a = await put(du, item("Lab Aura", { rules: [rule("aura", { size: 5, inside: [row("Lab Dread", whileHurt), { row: "difficultTerrain", affects: "everyone", when: whileHurt }] })] }), { origin: gob });
  const rough = () => AF.areasNow(K.scene, { fresh: true }).some(x => AF.rowsOf(x, "difficultTerrain").length > 0);
  await AU.refreshAuras();
  say("Durgan is healthy: Dread on, Difficult Terrain", [who("Lab Dread"), rough()], [[], false]);
  await hurt(du, du.system.bdt);
  say("he becomes Bloodied", [who("Lab Dread"), rough()], [["Orc", "Goblin"], true]);
  await hurt(du, 0);
  say("he is healed", [who("Lab Dread"), rough()], [[], false]);
  await a.delete(); await AU.refreshAuras();
}

console.log("--- 4. an Effect an Aura gives knows what gave the Aura, as a Zone's does (R29)");
{
  const strong = item("Lab Gift", { rules: [rule("stats", { stat: "speed", amount: "@cause.tier", countsAs: "increase" })] });
  const a = await put(du, item("Lab Aura", { rules: [rule("aura", { size: 5, inside: [{ row: "givesEffect", affects: "everyone", effect: { uuid: strong.uuid, name: "Lab Gift" }, when: [] }] })] }), { origin: gob, cause: { actionName: "Lab Song", tier: 3, ap: 2, traits: ["spell"] } });
  await AU.refreshAuras();
  const e = orc.effects.find(x => x.name === "Lab Gift"), c = e?.flags.twod12.cause ?? {};
  say("its cause: the Action, its Tier, its AP, its traits", [c.actionName, c.tier, c.ap, c.traits], ["Lab Song", 3, 2, ["spell"]]);
  say("its origin is the creature the Aura belongs to", [e?.origin === du.uuid, c.originUuid === du.uuid], [true, true]);
  orc.prepare();
  say("'Speed +@cause.tier'", orc.system.moveSpeed - orc.system.speed, 3);
  await a.delete(); await AU.refreshAuras();
}
done();
