// Run with: node tools/tests/run.mjs (or node tools/tests/t638.mjs)
// v0.0.950 (Lucas's checklist on v0.0.943, n883: "It didnt show her picture (to identify the hex) and extend didnt work"): what a Save spell gives
// keeps its cause (the Action, the Tier, its AP and traits), so the Witch's seal and Hold the Hex know it; "Your roll" on every character's
// cards lists only what applies; a rule used this round is told by data; Armor Training is gone.
import fs from "node:fs";
import { ash, check, done } from "./checklist/_ash.mjs";
const K = await ash(), A = K.ash;
const I = await K.mod("inline"), AX = await K.mod("actions"), EX = await K.mod("extend"), MK = await K.mod("mark"), AC = await K.mod("actioncard"), V = await K.mod("cardview");
const Flat = globalThis.Roll; let turns = 0;
globalThis.Roll = class extends Flat { async evaluate() { A.face = 1 + (++turns % 2); return super.evaluate(); } };

console.log("--- a Save spell's Effects keep their cause");
const cast = async (action, hexed) => {
  const w = K.actor("Tirza (level 1)"), t = K.actor("Ash Acolyte");
  await K.learn(w, action);
  await A.fight(w, t); A.turnOf(w);
  if (hexed) { await AX.useAction(w, K.own(w, "Lay a Hex", "action"), {}); await A.settle(); }
  await w.update({ "system.surge": 3 }); w.system.surge = 3;   // Frays of Sleep costs 1
  A.target(t);
  const n = K.messages.length;
  await AX.useAction(w, K.own(w, action, "action"), {}); await A.settle();
  const m = A.since(n).find(x => x.flags?.twod12?.saveCard);
  m.flags.twod12.saveCard.cfg.dc = 60;
  await I.saveRollAll(m); await A.settle();
  if (m.flags.twod12.saveCard.rows[0].result?.ccComps?.length) { await I.saveDamage(m); await A.settle(); }
  const dmg = K.messages.map(x => x.flags?.twod12?.ccDmg).filter(Boolean).at(-1) ?? null;
  return { w, t, dmg, fx: t.effects.map(e => ({ name: e.name, cause: e.flags?.twod12?.cause, hex: MK.isHexEffect(e.flags?.twod12), ext: EX.extendable(e.flags?.twod12, w.uuid, "witch") })) };
};
const plain = await cast("Crooked Step", false), hexed = await cast("Crooked Step", true), frays = await cast("Frays of Sleep", true), stare = await cast("Hexing Stare", false);
check("Crooked Step alone: its cause is known, and it is no hex", plain.fx.length === 1 && plain.fx[0].cause?.actionName === "Crooked Step" && plain.fx[0].cause.tier === 1 && plain.fx[0].cause.ap === 2 && !plain.fx[0].hex && !plain.fx[0].ext, plain.fx);
check("after Lay a Hex: a hex, and Hold the Hex can extend it", hexed.fx.length === 1 && hexed.fx[0].hex && hexed.fx[0].ext && hexed.fx[0].cause.originUuid === hexed.w.uuid, hexed.fx);
check("Frays of Sleep after it deals damage first: its damage row carries [Witch], its AP and its user", frays.dmg?.name === "Frays of Sleep" && frays.dmg.traits.includes("witch") && frays.dmg.ap === 2 && frays.dmg.originUuid === frays.w.uuid, { n: frays.dmg?.name, t: frays.dmg?.traits, ap: frays.dmg?.ap });
check("Hexing Stare, a [Witch] spell of its own: Riled is a hex", stare.fx.length === 1 && stare.fx[0].hex && stare.fx[0].ext, stare.fx);

const BO = await K.mod("bonus"), mn = K.item("Mind Needle", "actions"), feeds = (w, t) => BO.collectBonuses(w, [...mn.system.traits], 2, { target: t, version: mn.system.versions[0] }).some(b => b.effect === "Feed on Misery");
check("v0.1.40: Feed on Misery reads that cause: a hex, or a spell after Lay a Hex; not Crooked Step alone, nor another Witch's hex", feeds(stare.w, stare.t) && feeds(hexed.w, hexed.t) && !feeds(plain.w, plain.t) && !feeds(plain.w, stare.t), [feeds(stare.w, stare.t), feeds(hexed.w, hexed.t), feeds(plain.w, plain.t), feeds(plain.w, stare.t)]);

console.log("--- Your roll, every character's cards");
for (const n of ["Aveline", "Durgan", "Kaela", "Ragde", "Sylwen", "Thaugrim", "Tirza", "Tobin"]) {
  const a = K.actor(`${n} (level 1)`), struck = [];
  for (const it of a.itemTypes.action) for (const c of AC.rollStripSources(a, it).chips) if (!c.applies) struck.push(`${it.name}: ${c.label}`);
  check(`${n}: nothing struck before anything is used`, !struck.length, struck);
}
const chips = V.rollStripChips({ mods: [{ id: "a", name: "Other", boons: 1, match: false, naWhy: "only [Strike] Actions" }, { id: "b", name: "Spent", boons: 1, match: false, naWhy: "any words", used: true }], notNow: [{ effect: "Zeal", why: "only [Strike] Actions" }, { effect: "Trick", why: "any words", used: true }] });
check("the source's `used` decides, not its words", chips.map(c => c.label).join() === "Spent,Trick" && chips.every(c => c.why === "Not now: already used this round"), chips);

console.log("--- Armor Training is gone");
const root = new URL("../../", import.meta.url), left = [];
for (const d of ["module", "templates", "styles"]) for (const f of fs.readdirSync(new URL(`${d}/`, root))) if (/\.(mjs|hbs|css)$/.test(f) && /armorTraining|armorUntrained|Armor Training|[Uu]ntrained/.test(fs.readFileSync(new URL(`${d}/${f}`, root), "utf8"))) left.push(f);
check("no file of the system names it", !left.length, left);
done();
