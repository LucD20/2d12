// Run with: node tools/tests/run.mjs t790 (build the packs first)
// v0.1.23 (Lucas, 2026-12-27: "Make those still by hand automations"): Overcast's Safe on a card's own damage (Fault Line) and on what gives a Lingering; a stretch
// that names no Tier, given by the area's Hazardous Terrain (Burning Ground). The swap with an empty place: t791.
import { magicKit, check, done } from "./checklist/_c-magic.mjs";
const K = await magicKit(), A = K.ash, I = await K.mod("inline"), AX = await K.mod("actions"), CD = await K.mod("ccdamage"), CC = await K.mod("chatcards"), AF = await K.mod("areafx"), Z = await K.mod("zone"), M = await K.mod("magic"), FX = await K.mod("effects");
const Flat = globalThis.Roll; let turns = 0;
globalThis.Roll = class extends Flat { async evaluate() { A.face = 1 + (++turns % 2); return super.evaluate(); } };   // no doubles
const fxOf = a => [...a.effects].map(e => e.name).join(", "), lost = a => { const d = a.system.damage; return d.bodyLethal + d.bodyNonlethal + d.mindLethal + d.mindNonlethal; };

console.log("--- the damage's groups");
{
  const g = [{ tier: 1, comps: [{ total: 5 }], conds: ["@Condition[prone]"] }, { tier: 3, comps: [] }], t = [{ uuid: "ally", tier: 1 }, { uuid: "foe", tier: 1 }, { uuid: "ally2", tier: 3 }];
  const r = CD.spareFrom(g, t, u => /^ally/.test(u));
  check("an ally's group has no damage and keeps the rest of its Tier", r.targets.map(x => r.groups[x.g].comps.length).join() === "0,1,0" && r.groups[r.targets[0].g].conds.length === 1 && r.groups[r.targets[0].g].safe === true, r);
  const all = CD.spareFrom(g, t.slice(0, 1), () => true); check("nobody left on a group: it goes", all.groups.filter(x => x.comps.length).length === 0 && all.targets[0].g < all.groups.length, all);
  check("nobody spared: as it was", CD.spareFrom(g, t, () => false).groups === g);
}

console.log("--- Fault Line");
const quake = async (school) => {
  const me = K.actor("Ragde (level 1)"), ally = K.actor("Durgan (level 1)"), foe = K.actor("Orc Warrior");
  await A.fight(me, ally, foe); A.turnOf(me); for (const [a, d] of [[me, 1], [ally, 1], [foe, -1]]) a.token.disposition = d;
  await me.update({ "system.surge": 6 }); me.system.surge = 6; A.target(ally, foe);
  const n = K.messages.length;
  for (const g of ["Living Stone (Earth Gate)"]) await FX.createEffect(me, K.item(g, "effects"), FX.originInfo(me.uuid));
  const ready = canvas.ready; canvas.ready = false;   // no area to place here: its creatures are the targets
  await AX.useAction(me, K.own(me, "Fault Line", "action"), { rdState: { overcast: { school, path: [] } } }); await A.settle(); canvas.ready = ready;
  const m = A.since(n).find(x => x.flags?.twod12?.saveCard);
  m.flags.twod12.saveCard.cfg.dc = 60; await I.saveRollAll(m); await A.settle(); await I.saveDamage(m); await A.settle();
  const s = () => m.flags.twod12.ccDmg;
  for (let i = 0; i < s().rows.length; i++) if (!s().rows[i].applied) { await CD.ccDamageClick("ccApply", { dataset: { row: String(i), factor: "1" } }, m); await A.settle(); }
  return { rows: s().rows.length, safe: m.flags.twod12.saveCard.cfg.safe, ally: [lost(ally), fxOf(ally)], foe: [lost(foe), fxOf(foe)], html: String(m.content).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") };
};
const plain = await quake([]), safe = await quake(["safe"]);
console.log(JSON.stringify([plain, safe]));
check("without Safe both take it", plain.ally[0] > 0 && plain.foe[0] > 0 && /Prone/.test(plain.ally[1]) && /Prone/.test(plain.foe[1]));
check("Safe: the enemy takes it, the ally only falls Prone", safe.ally[0] === 0 && /Prone/.test(safe.ally[1]) && safe.foe[0] > 0 && /Prone/.test(safe.foe[1]));

console.log("--- a Lingering");
{
  const me = K.actor("Kaela (level 1)"), ally = K.actor("Durgan (level 1)"), foe = K.actor("Orc Warrior"); await A.fight(me, ally, foe); for (const [a, d] of [[me, 1], [ally, 1], [foe, -1]]) a.token.disposition = d;
  const bg = K.item("Burning Ground", "actions"), chip = bg.system.overcast.stretches[0].gives; console.log(chip);
  const give = async (text, safe) => { for (const a of [ally, foe]) { for (const e of [...a.effects]) await e.delete(); await I.applyConditionChip(text, { targets: [{ uuid: a.token.uuid, name: a.name }], actor: me, safe }); } await A.settle(); return [ally, foe].map(a => a.effects.size ?? [...a.effects].length).join(); };
  check("given by a Safe card: to the enemy only", (await give(chip, true)) === "0,1" && (await give(chip, false)) === "1,1");
  check("a Condition that is no Lingering reaches both", (await give("@Condition[prone]{Prone}", true)) === "1,1");
  check("the stretch chosen is the area's; one that names a Tier isn't", M.areaStretches(bg, ["path:0"]).join() === chip && !M.areaStretches(bg, []).length && !M.areaStretches(K.item("Blood Bloom", "actions"), ["path:0"]).length);
  const E = K.item("Burning Ground", "effects"), c = game.combat;
  const burn = async over => {
    await K.round(c, c.round + 1); for (const a of [ally, foe]) for (const e of [...a.effects]) await e.delete();
    const zone = Z.withOvercast({ ...Z.zoneFromItem(E), originUuid: me.uuid, originDisposition: 1, cause: { actionName: "Burning Ground", ap: 2, traits: ["fire", "spell"] }, cells: ["5,8"] }, over);
    const [reg] = await K.scene.createEmbeddedDocuments("Region", [{ name: "Burning Ground", shapes: [], flags: { twod12: { zone } } }]); AF.forgetAreas();
    for (const a of [ally, foe]) { await a.token.update({ x: 700, y: 500 }, { twod12Move: "undo" }); await A.move(a, 8, 5); await A.settle(); }
    await K.scene.deleteEmbeddedDocuments("Region", [reg.id]); AF.forgetAreas(); return [ally, foe].map(fxOf);
  };
  const gives = [chip], r = [await burn({}), await burn({ gives }), await burn({ gives, safe: true })]; console.log(JSON.stringify(r));
  check("the fire gives it when it is bought", r[0].every(x => !x) && r[1].every(x => /Lingering/.test(x)), r);
  check("with Safe, to the enemy only", !r[2][0] && /Lingering/.test(r[2][1]), r[2]);
}
done();
