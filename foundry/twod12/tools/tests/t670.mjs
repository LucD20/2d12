// Run with: node tools/tests/run.mjs t670 (build the packs first)
// v0.1.3 (the Effects review, C1): a `stats` rule gated by the fact its own reader answers ("+1 Speed while it wears no armor") called itself until it
// threw, on every creature with no armor: the Effect couldn't even be applied. Homebrew only: no shipped card has the shape. Two parts: what the
// three cases answer, and every rule the check accepts with a now term, on one creature and on two under each other's.
import { homebrew } from "./_homebrew.mjs";
import { check, done } from "./checklist/_kit.mjs";
const H = await homebrew(), { K, R, rule } = H;
const RQ = await K.mod("rulequery"), S = await K.mod("speedmods"), D = await K.mod("defense");
const ENDS = { ends: { duration: { until: "endOfEncounter" } } };
const a = K.actor("Ash Priest"), b = K.actor("Grave Wisp"); K.place(a, 0, 0); K.place(b, 1, 0);
const ask = f => { try { return f(); } catch (e) { return `THROWS ${e.constructor.name}`; } };
const clear = c => { for (const e of [...c.effects]) c.effects.delete(e.id); };

console.log("--- a creature with no armor, its Speed raised while it wears none");
check("Ash Priest wears no armor", ask(() => RQ.materialOf(a)) === "none");
const light = H.effect("HB Light Feet", [rule("stats", { stat: "speed", amount: 1, countsAs: "bonus", when: ["self:material:none"] })], ENDS);
check("the check accepts it", !H.issues(light.system).length, H.issues(light.system));
const put = await H.put(a, light, a).then(e => e?.name, e => `THROWS ${e.constructor.name}`);
check("it is applied", put === "HB Light Feet", put);
check("Speed 6 is 7", ask(() => S.applySpeedMods(a, 6)) === 7, ask(() => S.applySpeedMods(a, 6)));
check("it still wears no armor", ask(() => RQ.materialOf(a)) === "none", ask(() => RQ.materialOf(a)));
await H.put(a, H.effect("HB Hide", [rule("stats", { stat: "material", material: "plate", when: ["self:material:none"] })], ENDS), a).catch(() => null);
check("\"counts as wearing plate, while it wears no armor\" gives it plate", ask(() => RQ.materialOf(a)) === "plate", ask(() => RQ.materialOf(a)));
clear(a);

console.log("--- a Ward bonus while it has Fire Resistance");
await H.put(b, H.effect("HB Ember Ward", [rule("stats", { stat: "defense", defense: "ward", amount: 1, countsAs: "bonus", when: ["self:resists:fire"] })], ENDS), b).catch(() => null);
const ward = c => ask(() => D.defenseBonus(c, "ward", new Set()).total);
check("no Resistance: no bonus", ward(b) === 0, ward(b));
await H.put(b, H.effect("HB Ember Skin", [rule("stats", { stat: "resistance", subtype: "Fi", amount: 2 })], ENDS), b).catch(() => null);
check("the Resistance of another Effect: +1", ward(b) === 1, ward(b));
clear(b);

console.log("--- two creatures under each other's \"-1 Ward while its origin is Bloodied\"");
const hex = H.effect("HB Hex", [rule("stats", { stat: "defense", defense: "ward", amount: -1, countsAs: "bonus", when: ["origin:bloodied"] })], ENDS);
await H.put(a, hex, b).catch(() => null); await H.put(b, hex, a).catch(() => null);
check("neither is Bloodied: no penalty", ward(a) === 0 && ward(b) === 0, [ward(a), ward(b)]);
b.system.bloodied = true;
check("the origin is Bloodied: -1", ward(a) === -1 && ward(b) === 0, [ward(a), ward(b)]);
b.system.bloodied = false; clear(a); clear(b);

console.log("--- every rule and now term the check accepts, read by every reader of it");
const TERMS = ["self:material:none", "self:resists:fire", "self:armor:none", "self:solid-ground", "self:engaged", "self:negative-effect:any", "self:effect:hb-x", "self:condition:prone", { atLeast: ["self:guard", 1] }, { atLeast: ["self:escalation", 1] },
  "self:own-turn", "self:bloodied", "origin:material:none", "origin:resists:fire", "origin:engaged", "origin:bloodied", "origin:negative-effect:any", "self:sees:origin"];
const RULES = [{ ruleType: "stats", stat: "speed", amount: 1, countsAs: "bonus" }, { ruleType: "stats", stat: "defense", defense: "ward", amount: 1, countsAs: "bonus" }, { ruleType: "stats", stat: "resistance", subtype: "Fi", amount: 2 },
  { ruleType: "stats", stat: "material", material: "plate" }, { ruleType: "stats", stat: "coverGiven", coverLevel: "high" }, { ruleType: "limits", allTerrainDifficult: true }, { ruleType: "senses", sight: "cantSee" },
  { ruleType: "changesAction", what: "weaponProperty", weapons: "all", gainsOrLoses: "gains", property: "long" }, { ruleType: "aura", size: "2", inside: [{ row: "difficultTerrain", affects: "everyone" }] },
  { ruleType: "coreBehavior", behavior: "lowPosture" }, { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 } }];
const read = c => {
  S.applySpeedMods(c, 6); D.defenseBonus(c, "ward", new Set()); RQ.materialOf(c); RQ.resistsOf(c, "fire");
  const v = RQ.creatureView(c, { bearer: c }); for (const k of ["bloodied", "guard", "escalation", "armor", "material", "solidGround", "engaged", "ownTurn"]) void v[k]; v.negativeEffect("any");
  for (const t of Object.keys(R.TYPES)) RQ.rulesOfType(c, t);
};
const on = (id, origin, r) => ({ id, name: "HB Loop", origin: origin.uuid, disabled: false, statuses: new Set(), flags: { twod12: { rules: [R.normRule(r)], ends: {}, slug: "hb-loop", effectUuid: "Item.hbloop" } }, getFlag(s, k) { return this.flags[s]?.[k]; } });
let pairs = 0; const loops = [];
for (const r0 of RULES) for (const t of TERMS) {
  const r = rule(r0.ruleType, { ...r0, when: [t] });
  if (H.issues({ rules: [r] }).length) continue;   // the check refuses it: the author is told
  pairs++;
  for (const two of [false, true]) {
    a.effects.set("hbA", on("hbA", two ? b : a, r)); if (two) b.effects.set("hbB", on("hbB", a, r));
    try { read(a); } catch (e) { loops.push(`${r0.ruleType}${r0.stat ? `:${r0.stat}` : ""} ${JSON.stringify(t)}${two ? " (two creatures)" : ""}: ${e.constructor.name}`); }
    a.effects.delete("hbA"); b.effects.delete("hbB");
  }
}
check(`${pairs} pairs: none throws`, pairs > 150 && !loops.length, loops);
console.log("--- a Resistance that asks about another one (Reviewer B: the guard is by subtype, not by creature)");
{
  const c = K.actor("Orc Warrior"), res = (name, subtype, when) => H.put(c, H.effect(name, [rule("stats", { stat: "resistance", subtype, amount: 2, ...(when ? { when } : {}) })], { ends: { duration: { until: "endOfEncounter" } } }), c);
  K.place(c, 9, 9);
  const base = D.defenseBonus(c, "ward", new Set()).total;
  await res("HB Cold Skin", "Co"); await res("HB Fire From Cold", "Fi", ["self:resists:cold"]);
  await H.put(c, H.effect("HB Ember Ward", [rule("stats", { stat: "defense", defense: "ward", amount: 1, countsAs: "bonus", when: ["self:resists:fire"] })], { ends: { duration: { until: "endOfEncounter" } } }), c);
  const got = [RQ.resistsOf(c, "cold"), RQ.resistsOf(c, "fire"), D.defenseBonus(c, "ward", new Set()).total - base];
  check("Resistance Cold gives Resistance Fire, which gives +1 Ward", got.join() === "true,true,1", got);
}
done();
