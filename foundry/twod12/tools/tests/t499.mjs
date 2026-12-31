// Run with: node tools/tests/run.mjs (or node tools/tests/t499.mjs)
// v0.0.750 (the Effect redesign, stage 5): context is "cause" everywhere (flags.twod12.cause: originUuid, actionName, tier, ap, traits; effects.mjs
// causeFrom); its rules read it as the cause:* facts and @cause.k. v0.0.742 (the Effects engine, Stage 6): the applier passes context. An applied Effect stores what gave it (flags.twod12.context: origin, action,
// tier, ap, traits; effects.mjs contextFrom); each sender passes its part (origin.ctx); its rules read it as facts (context:tier:N, context:ap:N,
// context:trait:x) and as @context.k in a formula; rulesOfKind's entries carry it; the dock card names the Action and its Tier.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");

globalThis.Hooks = { on() {}, off() {}, once() {} };
globalThis.Combat = class {};
globalThis.CONFIG = { time: {}, Canvas: { detectionModes: {} } };
globalThis.CONST = { KEYBINDING_PRECEDENCE: { PRIORITY: 1 } };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.foundry = {
  applications: { api: { ApplicationV2: class {}, DialogV2: {} }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } },
  utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), randomID: () => "id_1" }
};
globalThis.game = { system: { version: "0.0.742" }, user: { id: "gm", isGM: true, isActiveGM: true }, settings: { register() {}, get: () => false }, combat: null };
globalThis.canvas = { grid: { size: 100, distance: 1, isSquare: true }, tokens: { controlled: [], placeables: [], get: () => null }, regions: { placeables: [] } };
const FX = await import(ROOTURL + "module/effects.mjs"), RQ = await import(ROOTURL + "module/rulequery.mjs"), F = await import(ROOTURL + "module/fxrules.mjs");
const item = f => { const d = JSON.parse(fs.readFileSync(new URL(`packs/_source/effects/${f}.effect.json`, ROOTURL), "utf8")); return { ...d, uuid: `Compendium.twod12.effects.Item.${d._id}` }; };
let effSeq = 0;
function makeActor(uuid, name) {
  const list = [];
  const effects = Object.assign(list, { get: id => list.find(e => e.id === id) ?? null });
  return { uuid, name, isOwner: true, statuses: new Set(), system: {}, items: [], itemTypes: { action: [] }, effects,
    createEmbeddedDocuments: async (type, arr) => arr.map(d => { const f = d.flags?.twod12 ?? {}; const e = { id: `ef_${++effSeq}`, name: d.name, disabled: false, origin: d.origin ?? "", statuses: new Set(d.statuses ?? []), flags: { twod12: f }, getFlag: (ns, k) => (ns === "twod12" ? f[k] : undefined), setFlag: async (ns, k, v) => { f[k] = v; } }; list.push(e); return e; }),
    deleteEmbeddedDocuments: async (type, ids) => { for (const id of ids) { const i = list.findIndex(e => e.id === id); if (i >= 0) list.splice(i, 1); } } };
}
const tob = makeActor("Actor.tob", "Tobin"), orc = makeActor("Actor.orc", "Orc Warrior"), a2 = makeActor("Actor.a2", "Durgan"), a3 = makeActor("Actor.a3", "Sera");
const map = new Map([tob, orc, a2, a3].map(a => [a.uuid, a]));
globalThis.fromUuidSync = u => map.get(u) ?? null;

console.log("--- causeFrom: what each kind of sender passes");
const show = c => JSON.stringify(c);
console.log("  nothing:", show(FX.causeFrom(null)));
console.log("  an origin with no cause (an aura, a Zone with none):", show(FX.causeFrom({ actorUuid: "Actor.tob" })));
console.log("  srcName and traits only (an older sender):", show(FX.causeFrom({ actorUuid: "Actor.tob", srcName: "Snap Shot: Critical", traits: ["weapon", "ranged"] })));
console.log("  a no-roll Version (no Tier):", show(FX.causeFrom({ actorUuid: "Actor.tob", srcName: "Raise Shield", cause: { actionName: "Raise Shield", ap: 1, traits: new Set(["weapon"]) } })));
console.log("  a Tier 3 (Feint):", show(FX.causeFrom({ actorUuid: "Actor.tob", cause: { actionName: "Feint", tier: 3, ap: 1, traits: ["focus", "mind"] } })));
console.log("  a damage row (Tier 2, AP from the card):", show(FX.causeFrom({ actorUuid: "Actor.orc", srcName: "Brutal Swing", cause: { actionName: "Brutal Swing", tier: 2, ap: "2", traits: ["weapon", "strike"] } })));
console.log("  a 0 AP Reaction keeps AP 0; a Tier above 3 caps:", show(FX.causeFrom({ cause: { tier: 5, ap: 0 } })));

console.log("--- each sender passes its cause (origin.cause)");
const senders = [
  ["actions.mjs, a no-roll Version", "module/actions.mjs", /applyEffects\(auto, isSelf[^\n]*cause: \{ actionName: item\.name, ap: version\.ap, traits/],
  ["actions.mjs, a Tier's effects", "module/actions.mjs", /const how = t => \(\{ \.\.\.how0, cause: \{ actionName: item\.name, tier: t, ap: version\.ap/],
  ["actions.mjs, a no-damage Tier's chips name the Tier", "module/actions.mjs", /applyConditionChip\(chip, \{ targets: uuids\.map[^\n]*message: cmsg, tier: t, cause: how\(t\)\.cause \}/],
  ["actions.mjs, Raise Shield", "module/actions.mjs", /createEffect\(actor, fxItem, \{ \.\.\.originInfo\(actor\.uuid\), srcName: item\.name, cause: \{/],
  ["ccdamage.mjs, a row's Tier", "module/ccdamage.mjs", /cause: \{ actionName: s\.name \?\? "", tier: Number\(r\.tier\) \|\| 0, ap: s\.ap/],
  ["damage.mjs, the card's (6 senders, v0.1.3: the damage moment's)", "module/damage.mjs", /cardOrigin\(f, /g],
  ["inline.mjs, an @Effect chip (2 senders)", "module/inline.mjs", /cause: chipCause\(ctx, origin\)/g],
  ["inline.mjs, an @Condition chip", "module/inline.mjs", /cause: chipCause\(ctx, src\)/],
  ["ccdamage.mjs, a row's Conditions take its cause", "module/ccdamage.mjs", /applyConditionChip\(chip, \{[^\n]*cause: origin\.cause, echo: s\.echo \?\? 0, safe: !!s\.safe \}/],
  ["template.mjs, a placed Zone keeps it", "module/template.mjs", /cause: zcause/g],
  ["zone.mjs, a Zone's Effects", "module/zone.mjs", /\.\.\.\(w\.zone\.cause \? \{ cause: w\.zone\.cause \} : \{\}\)/],
  ["areafx.mjs, an [HT]'s Effect", "module/areafx.mjs", /\.\.\.\(area\.zone\?\.cause \? \{ cause: area\.zone\.cause \} : \{\}\)/],
  ["effects.mjs, stored on the applied Effect", "module/effects.mjs", /cause: causeFrom\(origin\)/]
];
for (const [what, f, re] of senders) console.log(`  ${what}:`, re.global ? (src(f).match(re) ?? []).length : re.test(src(f)));

console.log("--- stored on the applied Effect (Tobin's Feint, Tier 3, on an Orc Warrior)");
const feint = structuredClone((await import("./_aimed.mjs")).AIMED); feint.uuid ??= `Compendium.twod12.effects.Item.${feint._id}`;
await FX.createEffect(tob, feint, { actorUuid: tob.uuid, cause: { actionName: "Feint", tier: 3, ap: 1, traits: ["focus", "mind"] } }, { aim: orc.uuid, value: 2 });
const fe = tob.effects[0];
console.log("  cause:", show(fe.getFlag("twod12", "cause")), "| value:", fe.getFlag("twod12", "value"), "| aim:", fe.getFlag("twod12", "aimUuid"));
console.log("  the dock card's From Action:", JSON.stringify(FX.actOf(fe)));
console.log("  srcName wins when given:", JSON.stringify(FX.actOf({ getFlag: (ns, k) => ({ srcName: "Snap Shot", cause: { actionName: "x", tier: 2 } })[k] })), "| no Tier:", JSON.stringify(FX.actOf({ getFlag: (ns, k) => ({ srcName: "Raise Shield", cause: { tier: 0 } })[k] })));
const ent = RQ.rulesOfType(tob, "rolls");
console.log("  rulesOfType entries carry it:", ent.length, ent.map(x => `${x.cause?.actionName} T${x.cause?.tier}`).join(", "));

console.log("--- facts and @cause");
console.log("  causeOf:", show({ ...RQ.causeOf(fe.getFlag("twod12", "cause")), traits: [...RQ.causeOf(fe.getFlag("twod12", "cause")).traits] }));
console.log("  causeOf none / AP null:", JSON.stringify(RQ.causeOf(null)), JSON.stringify(RQ.causeOf({ tier: 0, ap: null, traits: [] })));
console.log("  @cause.tier on the Feint:", RQ.numberOf("@cause.tier", { actor: tob, effect: fe }), "| @cause.ap * 2 + 1:", RQ.numberOf("@cause.ap * 2 + 1", { actor: tob, effect: fe }), "| given wins:", RQ.numberOf("@cause.tier", { actor: tob, effect: fe, cause: { tier: 1 } }), "| no effect:", RQ.numberOf("@cause.tier + 5", { actor: tob }));

console.log("--- a rule with when: [{ equals: [\"cause:tier\", 3] }] opens only from a Tier 3");
const gated = structuredClone(feint);
gated.name = "Test (Tier 3 only)"; gated.uuid = "Compendium.twod12.effects.Item.testT3"; gated.system.appliedToUser = false;
gated.system.rules = [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [{ equals: ["cause:tier", 3] }] }, { id: "r2", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: [{ not: "cause:path:fire" }] }];
for (const [a, tier, traits] of [[a2, 2, ["__path:fire"]], [a3, 3, ["mind"]]]) {
  await FX.createEffect(a, gated, { actorUuid: tob.uuid, cause: { actionName: "Test", tier, ap: 2, traits } });
  const on = RQ.rulesOfType(a, "rolls").map(x => x.rule.id), all = RQ.rulesOfType(a, "rolls", { withInactive: true }).filter(x => x.inactive).map(x => `${x.rule.id}: ${x.why}`);
  console.log(`  ${a.name}, Tier ${tier} [${traits}]: on [${on.join(", ")}]; off: ${all.join(" | ") || "none"}`);
}
console.log("  the words:", F.whenText([{ equals: ["cause:tier", 3] }]), "/", F.whenText([{ equals: ["cause:ap", 2] }]), "/", F.whenText([{ not: "cause:path:fire" }]));
