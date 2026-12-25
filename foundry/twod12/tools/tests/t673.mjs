// Run with: node tools/tests/run.mjs t673 (build the packs first)
// v0.1.FX (the Effects review, R26 and R35): the Conditions an Effect brings last as long as it. One brought by an Effect lengthened by an Echo showed
// a round more than it, and one brought by a Fading Effect faded by itself, by its own value: it ended rounds before the Effect that brings it. The two
// twins that bring them (by uuid, by name) are one now (effects.mjs createChildren).
import { homebrew } from "./_homebrew.mjs";
import { fight, endTurn } from "./checklist/_b-table.mjs";
import { check, done } from "./checklist/_kit.mjs";

const H = await homebrew(), { K, rule } = H, F = "twod12";
const c = K.actor("Kaela (level 1)"), foe = K.actor("Orc Warrior"), prov = K.item("Provoked", "conditions"), hind = K.item("Hindered", "conditions");
const both = [rule("grants", { effect: { uuid: prov.uuid, name: "Provoked" } }), rule("grants", { effect: { name: "Hindered" } })];
const of = p => c.effects.filter(e => e.getFlag(F, "linkedTo") === p.id), left = e => `${e.name}: ${e.getFlag(F, "duration").until || "no clock"}${e.getFlag(F, "duration").until ? ` ${e.getFlag(F, "remaining")}` : ""}`;
const clear = async () => { await c.deleteEmbeddedDocuments("ActiveEffect", c.effects.map(e => e.id)); };
await fight(K, [foe, c]);
const info = H.E.originInfo(foe.uuid);

console.log("--- an Echo's extra round (2 rounds and 1 more)");
{
  const p = await H.put(c, H.effect("HB Bind", both, { ends: { duration: { until: "rounds", rounds: 2 } } }), { ...info, extraRounds: 1 }), kids = of(p);
  check("the Effect: 3 rounds", p.getFlag(F, "remaining") === 3, left(p));
  check("the two it brings: 3 rounds too", kids.length === 2 && kids.every(k => k.getFlag(F, "remaining") === 3), kids.map(left));
  await clear();
}
console.log("--- a Fading Effect of value 3");
{
  const rot = H.effect("HB Rot", both, { hasValue: true, ends: { duration: { until: "fading" } } });
  const p = await H.put(c, rot, { ...info }, { value: 3 }), kids = of(p);
  check("what it brings has no clock of its own", kids.length === 2 && kids.every(k => !k.getFlag(F, "duration").until), kids.map(left));
  const amend = kids[0] ? H.E.amendData(rot, p, { value: 3, duration: { until: "fading" } }).linked(kids[0]) : {};
  check("nor when the condition strip rewrites the parent (amendData)", amend[`flags.${F}.duration`]?.until === "", amend[`flags.${F}.duration`]);
  const seen = [];
  for (let i = 0; i < 5 && c.effects.get(p.id); i++) { seen.push(`${c.effects.get(p.id).getFlag(F, "value")}: ${of(p).length}`); await endTurn(game.combat); await endTurn(game.combat); }
  check("both are there while it fades (its first countdown is at the end of the Orc's next turn)", seen.join(" | ") === "3: 2 | 3: 2 | 2: 2 | 1: 2", seen);
  check("and leave with it", !c.effects.get(p.id) && !of(p).length, c.effects.map(left));
  await clear();
}
console.log("--- one the creature already has, longer than the Effect that brings another");
{
  const own = await H.put(c, hind, { ...info }, { duration: { until: "rounds", rounds: 5 } });
  await H.put(c, H.effect("HB Rot", both, { hasValue: true, ends: { duration: { until: "fading" } } }), { ...info }, { value: 2 });
  check("its own 5 rounds stay", !!c.effects.get(own.id), c.effects.map(left));
  await clear();
}
console.log("--- \"increase its Slowed by 1\" (raiseBy, by uuid only, as before)");
{
  const slow = K.item("Slowed", "conditions"), own = await H.put(c, slow, { ...info }, { value: 1, duration: { until: "rounds", rounds: 5 } });
  await H.put(c, H.effect("HB Drag", [rule("grants", { effect: { uuid: slow.uuid, name: "Slowed" }, effectValue: { how: "raiseBy", amount: 1 } })], { ends: { duration: { until: "rounds", rounds: 1 } } }), { ...info });
  check("one Slowed, 2", c.effects.filter(e => e.name.startsWith("Slowed")).length === 1 && c.effects.get(own.id)?.getFlag(F, "value") === 2, c.effects.map(e => e.name));
}
done();
