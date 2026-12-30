// Run with: node tools/tests/run.mjs t785
// The audit of 2026-12-27: R1-013 (book, Chapter 4), an Action with no roll and no Save switches Lethal and Nonlethal at no cost, when it is used;
// R4-001 (Chapter 10), Safe spares everyone but the enemies the damage, a Lingering included; R4-003, Echo lengthens every duration the spell writes
// in rounds (Cinder Stride: its Trail and its Mantle), and nothing that lasts EoT.
import { magicKit, check, done, aim, use } from "./checklist/_c-magic.mjs";
const K = await magicKit(), AF = await K.mod("areafx"), Z = await K.mod("zone"), TR = await K.mod("trail"), I = await K.mod("inline"), CB = await K.mod("combat"), E = await K.mod("effects");
const kaela = K.actor("Kaela (level 1)"), durgan = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior");
K.place(kaela, 2, 5); K.place(durgan, 3, 5); K.place(orc, 4, 5); for (const a of [kaela, durgan, orc]) { a.token.isOwner = true; a.token.disposition = a === orc ? -1 : 1; }
const c = await K.fight(kaela, durgan, orc);
console.log("--- Nonlethal with no roll");
const rebuke = K.own(durgan, "Rebuke", "action");
const hit = async on => {
  await K.round(c, c.round + 1); await CB.setAP(CB.combatantOf(durgan, c), 4); aim(durgan, orc);
  const RD = await K.mod("rolldlg"), r = await use(K, durgan, rebuke, { opts: { asReaction: true }, state: (st, inp) => { st.fold["g:dmg"] = true; if (on) RD.toggleChip(st, inp.chips.find(x => x.special === "nl")); } });
  const msg = r.msgs.find(m => m.getFlag("twod12", "action")), n = K.messages.length;
  await I.handleInline("Damage", I.parseInline("Damage", "2+1d6![mind,holy]"), { message: msg, actor: durgan, targets: [{ uuid: orc.token.uuid, name: "Orc" }] }); await K.ash.settle();
  const d = K.messages.slice(n).find(m => m.getFlag("twod12", "ccDmg"))?.getFlag("twod12", "ccDmg");
  return { line: r.lines.find(l => l.id === "syn:nl"), nl: d?.nl, html: K.text(r.html) };
};
let r = await hit(false); check("its window has the switch, off and with no cost", r.line?.name === "Nonlethal" && r.line.amount === "" && r.nl === false, [r.line, r.nl]);
r = await hit(true); check("switched: its damage is Nonlethal", r.nl === true, r.nl);
const stoke = await use(K, kaela, K.own(kaela, "Stoke", "action"), { tier: null }); check("an Action that deals no damage itself has no switch", !stoke.lines.some(l => l.id === "syn:nl"), stoke.lines.map(l => l.id));

console.log("--- Safe on an area that burns");
const fx = (name, sys) => { const it = new K.MiniItem({ _id: name.replace(/\W/g, "").padEnd(16, "0").slice(0, 16), name, type: "effect", img: "x.svg", system: sys, flags: {} }); it.prepare(); game.items.set(it.id, it); return it; };
const lingering = fx("HB Burning", { rules: [{ id: "r1", ruleType: "atMoment", moment: "turnEnd", when: ["user:is:self"], does: "damage", dice: "1d4", subtype: "Fi" }] });
const slowed = fx("HB Sooty", { rules: [{ id: "r1", ruleType: "stats", stat: "speed", amount: -1 }], ends: { duration: { until: "rounds", rounds: 1 } } });
const burn = async (effect, over) => {
  await K.round(c, c.round + 1); for (const a of [kaela, durgan, orc]) for (const e of [...a.effects]) if (/^HB /.test(e.name)) await e.delete();
  const z = Z.withOvercast({ name: "HB Fire", originUuid: kaela.uuid, originDisposition: 1, inside: [{ row: "hazardousTerrain", affects: "everyone", alsoOrigin: true, patterns: ["entering"], damage: [{ dice: "2", pool: "B", subtype: "Fi" }], effect: { uuid: effect.uuid, name: effect.name }, appearHandled: true }], ends: {}, cells: ["5,8"] }, over);
  const [reg] = await K.scene.createEmbeddedDocuments("Region", [{ name: "HB Fire", shapes: [], flags: { twod12: { zone: z } } }]); AF.forgetAreas();
  const out = {};
  for (const [k, a] of [["you", kaela], ["ally", durgan], ["enemy", orc]]) { const n = K.messages.length; await a.token.update({ x: 700, y: 500 }, { twod12Move: "undo" }); await K.ash.move(a, 8, 5); await K.ash.settle(); out[k] = `${K.messages.slice(n).some(m => m.getFlag("twod12", "ccDmg")) ? "burnt" : "-"} ${[...a.effects].filter(e => e.name === effect.name || /Burning|Sooty/.test(e.name)).map(e => e.getFlag("twod12", "duration")?.rounds ?? "?").join() || "-"}`; await a.token.update({ x: 1200, y: 900 }, { twod12Move: "undo" }); }
  await K.scene.deleteEmbeddedDocuments("Region", [reg.id]); AF.forgetAreas(); return out;
};
let b = await burn(lingering, {}); check("without Safe: everyone burns and gains the Lingering", Object.values(b).every(x => /^burnt [^-]/.test(x)), b);
b = await burn(lingering, { safe: true }); check("Safe: the enemy alone burns and gains the Lingering", /^burnt [^-]/.test(b.enemy) && b.you === "- -" && b.ally === "- -", b);
b = await burn(slowed, { safe: true }); check("Safe: another Effect of the area still reaches everyone", b.you === "- 1" && b.ally === "- 1" && b.enemy === "burnt 1", b);
b = await burn(slowed, { echo: 1 }); check("Echo: an Effect in rounds that the area gives lasts 1 more", Object.values(b).every(x => x === "burnt 2"), b);

console.log("--- Echo on a spell with two durations: Cinder Stride");
await kaela.createEmbeddedDocuments("Item", [JSON.parse(JSON.stringify(K.rawItem("Cinder Stride")))]);
await kaela.update({ "system.magic": { paths: { fire: 3 }, schools: { evocation: 3, alteration: 3 } }, "system.escalation": 3 });
const cb = CB.combatantOf(kaela, c); cb.token.object = kaela.token.object;
const stride = async click => {
  await K.round(c, c.round + 1); K.ash.turnOf(kaela); await CB.setAP(cb, 4); await kaela.update({ "system.surge": 5 }); await kaela.token.update({ x: 200, y: 500 }, { twod12Move: "undo" }); await cb.unsetFlag("twod12", "trail");
  for (const e of [...kaela.effects]) if (/Mantle/.test(e.name)) await e.delete();
  const w = await K.window(kaela, "Cinder Stride", { click, tier: 2 }); await K.ash.settle();
  const t = cb.getFlag("twod12", "trail"), made = [], real = K.scene.createEmbeddedDocuments;
  await cb.setFlag("twod12", "trail", { ...t, steps: [{ i: 5, j: 2 }, { i: 5, j: 3 }, { i: 5, j: 4 }] });
  K.scene.createEmbeddedDocuments = async (kind, list) => { made.push(...list); return list.map((d, i) => ({ id: `r${i}`, ...d, getFlag: (s, k) => d.flags?.[s]?.[k] })); };
  try { await TR.finishTrail(cb); } finally { K.scene.createEmbeddedDocuments = real; }
  return { missed: w.missed, trail: made[0]?.flags?.twod12?.duration?.rounds, safe: !!made[0]?.flags?.twod12?.zone?.safeDamage, mantle: [...kaela.effects].find(e => /Mantle/.test(e.name))?.getFlag("twod12", "duration")?.rounds };
};
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
r = await stride([]); check("no Overcast: the Trail 2 rounds, the Mantle 1", same(r, { missed: [], trail: 2, safe: false, mantle: 1 }), r);
r = await stride(["Echo"]); check("Echo: 3 and 2", same(r, { missed: [], trail: 3, safe: false, mantle: 2 }), r);
r = await stride(["Echo", "Safe"]); check("Echo and Safe: the Trail burns enemies alone too", same(r, { missed: [], trail: 3, safe: true, mantle: 2 }), r);
const eot = fx("HB Until", { rules: [{ id: "r1", ruleType: "stats", stat: "speed", amount: 1 }], ends: { duration: { until: "endOfTurn" } } });
await E.applyEffects([eot.uuid], [kaela.uuid], { ...E.originInfo(kaela.uuid), ...E.echoRounds(1) }); const d = [...kaela.effects].find(e => e.name === "HB Until")?.getFlag("twod12", "duration");
check("an EoT Effect gains nothing", d?.until === "endOfTurn" && (d.rounds ?? 1) === 1, d);
done();
