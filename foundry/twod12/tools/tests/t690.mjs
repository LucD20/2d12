// Run with: node tools/tests/run.mjs t690 (build the packs first)
// v0.1.FX (Effects review M1, R11, H2): a Zone's or an Aura's "gives an Effect" row asks its terms about the creature, as its other rows do. An Effect
// it gave stays until the creature leaves (an Effect that changes its own term is never given and taken in turn), and a creature that becomes (or
// stops being) Bloodied or Strained is read again at once.
import { lab } from "./fxlab.mjs";
const { K, R, RQ, rule, item, put, say, done, names, pause } = await lab();
const [Z, AU, AF, ST] = await Promise.all(["zone", "aura", "areafx", "states"].map(m => K.mod(m)));

const orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), du = K.actor("Durgan (level 1)");
K.place(orc, 1, 0); K.place(gob, 1, 1); K.place(du, 0, 0);
const fireproof = item("Fireproof", { rules: [rule("stats", { stat: "immunity", subtype: "Fi" })] });
await put(orc, fireproof);
const burn = item("Lab Burn", { rules: [rule("stats", { stat: "speed", amount: -1, countsAs: "increase" })] });
const noFire = { row: "givesEffect", affects: "everyone", effect: { uuid: burn.uuid, name: "Lab Burn" }, when: [{ not: "target:resists:fire" }] };

console.log("--- 1. the plans, with the row's terms and without (who is inside)");
const zone = { name: "Fire", inside: [noFire], cells: ["0,1", "1,1"], originDisposition: 1, originUuid: "" };
const tok = (a, i, j) => ({ id: a.name, disposition: -1, cells: [{ i, j }], doc: { actor: a, disposition: -1 } });
const toks = [tok(orc, 0, 1), tok(gob, 1, 1)], regs = [{ id: "r", zone }];
const fitsZone = (row, z, t) => RQ.areaTargetFits(R.rowTargetTerms(row), t.doc.actor, z.cause ?? null);
const got = m => [...m.keys()];
say("Zone, 'creatures with no Fire Resistance': gives it to", got(Z.zonePlan(regs, toks, fitsZone)), ["Goblin Sneak"]);
say("Zone, who is inside on a side it reaches", got(Z.zonePlan(regs, toks)), ["Orc Warrior", "Goblin Sneak"]);
const src = { key: "k", token: { id: "x" }, aura: { size: 2, who: "all", self: false, when: R.rowTargetTerms(noFire) } };
const at = [{ id: "Orc Warrior", actor: orc }, { id: "Goblin Sneak", actor: gob }], fitsAura = (s, t) => RQ.areaTargetFits(s.aura.when, t.actor, s.aura.cause ?? null);
say("Aura, the same row: gives it to", got(AU.auraPlan([src], at, () => 1, () => 0, fitsAura)), ["Goblin Sneak"]);
say("Aura, who is inside", got(AU.auraPlan([src], at, () => 1, () => 0)), ["Orc Warrior", "Goblin Sneak"]);
const area = { zone, od: 1, originUuid: "", cells: new Set(zone.cells) }, ot = { ...noFire, row: "difficultTerrain" };
say("its Difficult Terrain row with the same term reaches", [orc, gob].filter(a => AF.reaches(area, ot, { id: a.id, actor: a, disposition: -1 })).map(a => a.name), ["Goblin Sneak"]);

console.log("--- 2. an Aura on the table: 'Bloodied creatures inside gain Dread'");
const dread = item("Lab Dread", { rules: [rule("stats", { stat: "speed", amount: -1, countsAs: "increase" })] });
const row = (fx, when) => ({ row: "givesEffect", affects: "everyone", effect: { uuid: fx.uuid, name: fx.name }, when });
const auraOf = (name, inside) => item(name, { rules: [rule("aura", { size: 5, inside })] });
const has = (a, name) => names(a).includes(name);
const fear = await put(du, auraOf("Lab Fear", [row(dread, ["target:bloodied"])]), { origin: du });
const hurt = async (a, v) => { await a.update({ system: { damage: { bodyLethal: v } } }); await pause(330); };
await AU.refreshAuras();
say("nobody is Bloodied: has Dread", [orc, gob].filter(a => has(a, "Lab Dread")).map(a => a.name), []);
ST.registerStateHooks();
{
  const before = !!orc.system.bloodied;
  await hurt(orc, orc.system.bdt);
  say("the orc takes its Vigor in damage: Bloodied", [before, !!orc.system.bloodied], [false, true]);
  say("with no movement and no turn change, the Aura gives it Dread", [orc, gob].filter(a => has(a, "Lab Dread")).map(a => a.name), ["Orc Warrior"]);
  await hurt(orc, 0);
  say("healed while still inside: Bloodied", !!orc.system.bloodied, false);
  await AU.refreshAuras();
  say("it keeps Dread until it leaves", has(orc, "Lab Dread"), true);
  await orc.token.update({ x: 1200 }); await AU.refreshAuras();
  say("it leaves: Dread ends", has(orc, "Lab Dread"), false);
  await orc.token.update({ x: 100 }); await AU.refreshAuras();
  say("back inside, not Bloodied: no Dread", has(orc, "Lab Dread"), false);
  await fear.delete();
}

console.log("--- 3. a Zone on the table: 'creatures inside that aren't Bloodied gain Calm'; an undo counts too");
{
  const calm = item("Lab Calm", { rules: [rule("stats", { stat: "speed", amount: 1, countsAs: "increase" })] });
  const z = { name: "Calm", inside: [row(calm, [{ not: "target:bloodied" }])], cells: ["0,1", "1,1"], originDisposition: 1, originUuid: du.uuid, cause: {} };
  const reg = { id: "calm", name: "Calm", flags: { twod12: { zone: z } }, getFlag(s, k) { return this.flags[s]?.[k]; } };
  K.scene.regions.set(reg.id, reg);
  await orc.update({ system: { damage: { bodyLethal: orc.system.bdt } } }, { twod12Reset: true });
  await Z.refreshZones();
  say("Bloodied orc, healthy goblin: Calm on", [orc, gob].filter(a => has(a, "Lab Calm")).map(a => a.name), ["Goblin Sneak"]);
  await orc.update({ system: { damage: { bodyLethal: 0 } } }, { twod12Reset: true }); await pause(330);   // the damage undone
  say("the orc's damage is undone: Calm, with no movement", has(orc, "Lab Calm"), true);
  await hurt(orc, orc.system.bdt);
  say("the orc is Bloodied again while inside: it keeps Calm", [!!orc.system.bloodied, has(orc, "Lab Calm")], [true, true]);
  await orc.token.update({ x: 1200 }); await Z.refreshZones();
  say("it leaves: Calm ends", has(orc, "Lab Calm"), false);
  await orc.token.update({ x: 100 }); await Z.refreshZones();
  say("back inside, still Bloodied: no Calm", has(orc, "Lab Calm"), false);
  await hurt(orc, 0);
  K.scene.regions.delete(reg.id); await Z.refreshZones();
}

console.log("--- 4. an Effect that changes its own term isn't given and taken in turn");
const flameWard = item("Lab Flame Ward", { rules: [rule("stats", { stat: "resistance", subtype: "Fi", amount: 2 })] });
const warding = await put(du, auraOf("Lab Warding", [row(flameWard, [{ not: "target:resists:fire" }])]), { origin: du });
let made = 0, gone = 0;
Hooks.on("createActiveEffect", e => { if (e.name === "Lab Flame Ward") made++; }); Hooks.on("deleteActiveEffect", e => { if (e.name === "Lab Flame Ward") gone++; });
for (let i = 0; i < 4; i++) await AU.refreshAuras();
say("four refreshes: made, taken away", [made, gone], [1, 0]);
say("the goblin has it, the Fire-proof orc doesn't", [has(gob, "Lab Flame Ward"), has(orc, "Lab Flame Ward")], [true, false]);
await warding.delete();

console.log("--- 5. the sentence: the terms are the creatures', not the Effect's");
for (const r of [noFire, { ...noFire, when: ["target:resists:fire"] }, { ...noFire, alsoOrigin: true }, { ...noFire, when: ["target:bloodied"] }, { ...noFire, when: [{ not: "target:resists:fire" }, { atLeast: ["cause:ap", 3] }] }, { ...noFire, when: [] }]) console.log(R.plainText(R.rowSentence(r, { originName: "Kaela" })));
done();
