// Run with: node tools/tests/run.mjs t676 (build the packs first)
// v0.1.FX (the Effects review, C5, R19, M9): a rule that blocks Actions, used. With no Action named it stops every one, and its sentence says so (it
// said "Does nothing yet"); by the AP it is asked again once the Version is chosen; one about Reactions stops only the Reactions it names, and only
// warns (v0.0.460), while a block that isn't about Reactions still refuses.
import { homebrew } from "./_homebrew.mjs";
import { use } from "./checklist/_b-table.mjs";
import { check, done } from "./checklist/_kit.mjs";

const H = await homebrew(), { K, R, rule } = H;
console.log("--- what each block says (its sentence | why a use is refused)");
for (const when of [[], ["self:bloodied"], ["action:reaction"], ["action:reaction", "action:trait:melee"], ["action:reaction", "action:path:fire"], ["action:reaction", "action:name:riposte"], ["action:frequency:round", "action:reaction"],
  ["action:trait:strike", { not: "action:reaction" }], ["action:trait:move", { not: "action:name:evade" }], [{ not: "action:name:rally" }], [{ atLeast: ["action:ap", 3] }], ["action:trait:spell", { atLeast: ["action:ap", 2] }]]) {
  const r = R.normRule({ ruleType: "limits", blocksActions: true, when });
  console.log(`${JSON.stringify(when)}: ${R.plainText(R.sentence(r, { host: "effect" }))} | ${R.blockWhy(r, "Stunned")}`);
}

console.log("--- used");
const c = K.actor("Ragde (level 1)");
K.place(c, 5, 5); const cb = K.combat(c).combatants.contents[0], { setAP } = await K.mod("combat");
const V = ap => ({ ap, noTiers: true, tiers: false, effects: "Something happens." }), base = { distance: "self", targets: "You" };
const act = (name, o) => H.own(c, "action", name, { ...base, ...o });
const shout = act("HB Shout", { traits: [], versions: [V(1), V(3)] }), dodge = act("HB Dodge", { traits: ["move"], reaction: true, versions: [V(1)] }), parry = act("HB Parry", { traits: ["melee"], reaction: true, versions: [V(1)] }), jab = act("HB Jab", { traits: ["melee"], versions: [V(1)] });
async function tryIt(when, item, ap = 1) {
  const fx = await H.put(c, H.effect("HB Block", [rule("limits", { blocksActions: true, when })]), c);
  await setAP(cb, 4); K.notes.length = 0; const n = K.messages.length;
  await use(K, c, item, { opts: { quickAp: ap, skipDialog: true, noGrant: true, noHandle: true } });
  const out = { used: K.messages.length > n, why: K.notes.map(x => x.text).filter(x => /can't use/.test(x)).join(" / ") };
  await fx.delete?.(); c.effects.delete?.(fx.id); return out;
}
const say = async (label, when, item, ap, want) => { const o = await tryIt(when, item, ap); check(`${label}: ${item.name}${ap > 1 ? ` (${ap} AP)` : ""} ${want}`, o.used === (want !== "refused") && !!o.why === (want !== "used"), o); };
await say("Actions", [], shout, 1, "refused");
await say("Actions of 3 AP or more", [{ atLeast: ["action:ap", 3] }], shout, 1, "used");
await say("Actions of 3 AP or more", [{ atLeast: ["action:ap", 3] }], shout, 3, "refused");
await say("Reactions", ["action:reaction"], dodge, 1, "used with a warning");
await say("Reactions", ["action:reaction"], shout, 1, "used");
await say("[Melee] Reactions", ["action:reaction", "action:trait:melee"], parry, 1, "used with a warning");
await say("[Melee] Reactions", ["action:reaction", "action:trait:melee"], dodge, 1, "used");
await say("[Melee] Actions that aren't Reactions", ["action:trait:melee", { not: "action:reaction" }], jab, 1, "refused");
await say("[Melee] Actions that aren't Reactions", ["action:trait:melee", { not: "action:reaction" }], parry, 1, "used");
await say("[Melee] Actions", ["action:trait:melee"], parry, 1, "refused");
done();
