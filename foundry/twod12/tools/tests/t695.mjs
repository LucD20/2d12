// Run with: node tools/tests/run.mjs t695 (build the packs first)
// v0.1.FX (Effects review C15): a Resistance, Weakness or Immunity can ask who deals the damage ("Resist 5 Fire from undead"), the Tier it came on and
// the pool it goes to. Before, another creature was only its uuid there, and a term about it never held, nor its "not".
import { lab } from "./fxlab.mjs";
const { K, RQ, rule, item, put, say, done } = await lab();
const [CCD, SH] = await Promise.all(["ccdamage", "share"].map(m => K.mod(m)));
const orc = K.actor("Orc Warrior"), wisp = K.actor("Grave Wisp"), du = K.actor("Durgan (level 1)"), av = K.actor("Aveline (level 1)");
K.place(orc, 0, 0); K.place(wisp, 1, 0); K.place(du, 2, 0); K.place(av, 3, 0);
await wisp.update({ system: { tags: ["undead"] } });
const fire = (n, pool = "B") => [{ pool, sub: "Fi", total: n }];
/** The Fire Resistance `orc` has against this damage, as the damage card's row works it out. */
const row = (by, o = {}) => CCD.rowPreview(o.comps ?? fire(8), orc, CCD.damageSrc ? CCD.damageSrc({ originUuid: by.uuid, traits: o.traits ?? ["strike"], tier: o.tier ?? 1 }, o.comps ?? fire(8)) : { originUuid: by.uuid, traits: o.traits ?? ["strike"] }).mods.reduce((n, m) => n + Math.abs(m.v), 0);
const resist = async (name, when, o = {}) => put(orc, item(name, { rules: [rule("stats", { stat: "resistance", subtype: "Fi", amount: 5, when, ...o })] }), { origin: du });
const table = async (label, when, reads, want) => { const e = await resist("Lab Ward", when); say(label, reads.map(f => f()), want); await e.delete(); };

console.log("--- 1. who deals it");
await table("Resist 5 Fire 'from undead': the Grave Wisp's hit, Durgan's", ["user:tag:undead"], [() => row(wisp), () => row(du)], [5, 0]);
await table("its 'not'", [{ not: "user:tag:undead" }], [() => row(wisp), () => row(du)], [0, 5]);
await table("'from its origin' (Durgan gave it): Durgan's, Aveline's", ["user:is:origin"], [() => row(du), () => row(av)], [5, 0]);
await du.update({ system: { damage: { bodyLethal: du.system.bdt } } });
await table("'from a Bloodied creature': Durgan is, Aveline isn't", ["user:bloodied"], [() => row(du), () => row(av)], [5, 0]);
await table("its own damage: 'from itself'", ["user:is:self"], [() => row(orc), () => row(du)], [5, 0]);

console.log("--- 2. the Tier, the pool, the Action's traits");
await table("'on Tier 3': Tier 3, Tier 1, no Tier (a Zone's)", [{ atLeast: ["source:tier", 3] }], [() => row(du, { tier: 3 }), () => row(du, { tier: 1 }), () => row(du, { tier: 0 })], [5, 0, 0]);
await table("'to Resolve': Resolve, Vigor", ["damage:pool:resolve"], [() => row(du, { comps: fire(8, "M") }), () => row(du)], [5, 0]);
await table("'from a [Spell]' as before", ["source:trait:spell"], [() => row(du, { traits: ["spell"] }), () => row(du)], [5, 0]);
{
  const e = await resist("Lab Ward", ["user:tag:undead"]);
  say("standing on the sheet, with no damage in hand, it isn't a line", [CCD.dmgModsOf(orc).resist?.Fi ?? 0, CCD.creatureDamageLines(orc).filter(l => l.code === "Fi").length], [0, 0]);
  await e.delete();
}

console.log("--- 3. the card's Apply and a shared hit read the same");
{
  const e = await resist("Lab Ward", ["user:tag:undead"]);
  const lost = async by => {
    const was = Number(orc.system.damage.bodyLethal) || 0;
    const msg = await CCD.postCcDamage({ actor: by, title: "Lab", groups: [{ tier: 1, comps: fire(8) }], targets: [{ uuid: orc.token?.uuid ?? orc.uuid, name: orc.name, tier: 1 }], originUuid: by.uuid, traits: ["strike"] });
    if ((Number(orc.system.damage.bodyLethal) || 0) === was) await CCD.applyRows(structuredClone(msg.getFlag("twod12", "ccDmg")), [0], msg.id);
    const n = (Number(orc.system.damage.bodyLethal) || 0) - was;
    await orc.update({ system: { damage: { bodyLethal: 0 } } });
    return n;
  };
  say("8 Fire by the Grave Wisp, by Durgan: Vigor lost", [await lost(wisp), await lost(du)], [3, 8]);
  const a = { B: { l: 8, n: 0 }, M: { l: 0, n: 0 } };
  const r = await SH.applySplit(orc, a, { actorUuid: av.uuid, by: "Lab" }, { comps: fire(8), factor: 1, from: { uuid: wisp.uuid, traits: ["strike"], tier: 1 }, nl: false });
  say("the hit is shared with Aveline: the orc's half of 4 is Resisted too", r, { mine: 4, theirs: 0 });
  await e.delete();
}
done();
